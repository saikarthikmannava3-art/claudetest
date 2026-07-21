"""
Comprehensive Error Handling Middleware - Production-ready error handling
"""
from fastapi import Request, status
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from starlette.exceptions import HTTPException as StarletteHTTPException
from sqlalchemy.exc import SQLAlchemyError, IntegrityError, OperationalError
from pydantic import ValidationError
import logging
import traceback
from typing import Union
from datetime import datetime


logger = logging.getLogger(__name__)


class ErrorResponse:
    """Standardized error response format"""

    @staticmethod
    def format_error(
        error_code: str,
        message: str,
        details: Union[dict, list, str, None] = None,
        status_code: int = 500
    ) -> dict:
        """
        Format error response

        Args:
            error_code: Machine-readable error code
            message: Human-readable error message
            details: Additional error details
            status_code: HTTP status code

        Returns:
            Formatted error dict
        """
        error_response = {
            "success": False,
            "error": {
                "code": error_code,
                "message": message,
                "timestamp": datetime.utcnow().isoformat() + "Z"
            }
        }

        if details:
            error_response["error"]["details"] = details

        # Don't expose internal errors in production
        if status_code >= 500:
            error_response["error"]["message"] = "An internal error occurred. Please try again later."

        return error_response


async def http_exception_handler(request: Request, exc: StarletteHTTPException):
    """Handle HTTP exceptions"""
    logger.warning(
        f"HTTP {exc.status_code} on {request.method} {request.url.path}: {exc.detail}"
    )

    return JSONResponse(
        status_code=exc.status_code,
        content=ErrorResponse.format_error(
            error_code=f"HTTP_{exc.status_code}",
            message=exc.detail,
            status_code=exc.status_code
        )
    )


async def validation_exception_handler(request: Request, exc: RequestValidationError):
    """Handle request validation errors"""
    logger.warning(
        f"Validation error on {request.method} {request.url.path}: {exc.errors()}"
    )

    # Format validation errors for user
    formatted_errors = []
    for error in exc.errors():
        formatted_errors.append({
            "field": ".".join(str(loc) for loc in error["loc"]),
            "message": error["msg"],
            "type": error["type"]
        })

    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content=ErrorResponse.format_error(
            error_code="VALIDATION_ERROR",
            message="Request validation failed",
            details=formatted_errors,
            status_code=422
        )
    )


async def database_exception_handler(request: Request, exc: SQLAlchemyError):
    """Handle database errors"""
    logger.error(
        f"Database error on {request.method} {request.url.path}: {str(exc)}",
        exc_info=True
    )

    # Determine error type
    if isinstance(exc, IntegrityError):
        error_code = "DATABASE_INTEGRITY_ERROR"
        message = "Database constraint violation. The operation conflicts with existing data."
        status_code = status.HTTP_409_CONFLICT
    elif isinstance(exc, OperationalError):
        error_code = "DATABASE_CONNECTION_ERROR"
        message = "Database connection error. Please try again later."
        status_code = status.HTTP_503_SERVICE_UNAVAILABLE
    else:
        error_code = "DATABASE_ERROR"
        message = "A database error occurred"
        status_code = status.HTTP_500_INTERNAL_SERVER_ERROR

    return JSONResponse(
        status_code=status_code,
        content=ErrorResponse.format_error(
            error_code=error_code,
            message=message,
            status_code=status_code
        )
    )


async def generic_exception_handler(request: Request, exc: Exception):
    """Handle all uncaught exceptions"""
    # Log full exception with traceback
    logger.error(
        f"Uncaught exception on {request.method} {request.url.path}: {str(exc)}",
        exc_info=True
    )

    # Log stack trace for debugging
    logger.error(f"Stack trace: {traceback.format_exc()}")

    # Return generic error to user (don't expose internal details)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content=ErrorResponse.format_error(
            error_code="INTERNAL_SERVER_ERROR",
            message="An unexpected error occurred. Our team has been notified.",
            status_code=500
        )
    )


class ErrorLoggingMiddleware:
    """Middleware to log all errors with request context"""

    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            return await self.app(scope, receive, send)

        # Capture request details
        request_id = scope["headers"].get("x-request-id", "unknown")
        method = scope["method"]
        path = scope["path"]

        # Log request start
        logger.info(f"[{request_id}] {method} {path} - Request started")

        try:
            await self.app(scope, receive, send)
            logger.info(f"[{request_id}] {method} {path} - Request completed")
        except Exception as exc:
            logger.error(
                f"[{request_id}] {method} {path} - Request failed: {str(exc)}",
                exc_info=True
            )
            raise


# Custom exceptions for application logic
class ApplicationError(Exception):
    """Base exception for application errors"""

    def __init__(self, message: str, error_code: str = "APPLICATION_ERROR", status_code: int = 500):
        self.message = message
        self.error_code = error_code
        self.status_code = status_code
        super().__init__(self.message)


class AuthenticationError(ApplicationError):
    """Authentication failed"""

    def __init__(self, message: str = "Authentication failed"):
        super().__init__(message, "AUTHENTICATION_ERROR", status.HTTP_401_UNAUTHORIZED)


class AuthorizationError(ApplicationError):
    """Authorization failed"""

    def __init__(self, message: str = "You don't have permission to perform this action"):
        super().__init__(message, "AUTHORIZATION_ERROR", status.HTTP_403_FORBIDDEN)


class ResourceNotFoundError(ApplicationError):
    """Resource not found"""

    def __init__(self, resource: str = "Resource"):
        super().__init__(f"{resource} not found", "RESOURCE_NOT_FOUND", status.HTTP_404_NOT_FOUND)


class ResourceConflictError(ApplicationError):
    """Resource conflict (duplicate, etc.)"""

    def __init__(self, message: str = "Resource conflict"):
        super().__init__(message, "RESOURCE_CONFLICT", status.HTTP_409_CONFLICT)


class RateLimitError(ApplicationError):
    """Rate limit exceeded"""

    def __init__(self, message: str = "Rate limit exceeded. Please try again later."):
        super().__init__(message, "RATE_LIMIT_EXCEEDED", status.HTTP_429_TOO_MANY_REQUESTS)


class ExternalServiceError(ApplicationError):
    """External service (GitHub, Jira, etc.) error"""

    def __init__(self, service: str, message: str = None):
        msg = message or f"{service} service is temporarily unavailable"
        super().__init__(msg, "EXTERNAL_SERVICE_ERROR", status.HTTP_503_SERVICE_UNAVAILABLE)


class ValidationError(ApplicationError):
    """Business logic validation error"""

    def __init__(self, message: str, details: dict = None):
        super().__init__(message, "VALIDATION_ERROR", status.HTTP_422_UNPROCESSABLE_ENTITY)
        self.details = details


async def application_exception_handler(request: Request, exc: ApplicationError):
    """Handle custom application exceptions"""
    logger.warning(
        f"{exc.error_code} on {request.method} {request.url.path}: {exc.message}"
    )

    content = ErrorResponse.format_error(
        error_code=exc.error_code,
        message=exc.message,
        status_code=exc.status_code
    )

    if hasattr(exc, 'details') and exc.details:
        content["error"]["details"] = exc.details

    return JSONResponse(
        status_code=exc.status_code,
        content=content
    )


def register_exception_handlers(app):
    """Register all exception handlers with FastAPI app"""
    # HTTP exceptions
    app.add_exception_handler(StarletteHTTPException, http_exception_handler)

    # Validation errors
    app.add_exception_handler(RequestValidationError, validation_exception_handler)
    app.add_exception_handler(ValidationError, validation_exception_handler)

    # Database errors
    app.add_exception_handler(SQLAlchemyError, database_exception_handler)

    # Custom application errors
    app.add_exception_handler(ApplicationError, application_exception_handler)

    # Generic catch-all
    app.add_exception_handler(Exception, generic_exception_handler)

    logger.info("✓ Exception handlers registered")
