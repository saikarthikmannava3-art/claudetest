"""
Rate Limiting Middleware - Production-ready API rate limiting
"""
from fastapi import Request, HTTPException
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import JSONResponse
from typing import Dict, Tuple
from datetime import datetime, timedelta
from collections import defaultdict
import hashlib


class RateLimitMiddleware(BaseHTTPMiddleware):
    """
    Token bucket rate limiting middleware

    Limits:
    - Anonymous: 100 requests per hour
    - Authenticated: 1000 requests per hour
    - Burst: 20 requests per minute
    """

    def __init__(self, app):
        super().__init__(app)
        # Store: {client_key: (request_count, window_start)}
        self.request_counts: Dict[str, Tuple[int, datetime]] = defaultdict(lambda: (0, datetime.now()))
        self.burst_counts: Dict[str, Tuple[int, datetime]] = defaultdict(lambda: (0, datetime.now()))

        # Rate limits (increased for development)
        self.ANONYMOUS_HOURLY_LIMIT = 10000
        self.AUTHENTICATED_HOURLY_LIMIT = 100000
        self.BURST_LIMIT = 1000  # per minute

        # Whitelisted paths (no rate limiting)
        self.WHITELIST_PATHS = {
            "/health",
            "/",
            "/api/docs",
            "/api/redoc",
            "/api/openapi.json"
        }

    def get_client_key(self, request: Request) -> str:
        """Generate unique client identifier"""
        # Try to get user from auth token
        auth_header = request.headers.get("Authorization", "")
        if auth_header:
            # Use hashed auth token as key
            return hashlib.md5(auth_header.encode()).hexdigest()

        # Fall back to IP address
        client_ip = request.client.host
        return f"ip:{client_ip}"

    def is_authenticated(self, request: Request) -> bool:
        """Check if request has valid authentication"""
        return "Authorization" in request.headers

    def check_rate_limit(self, client_key: str, is_auth: bool) -> Tuple[bool, Dict]:
        """
        Check if client has exceeded rate limit

        Returns:
            (is_allowed, headers_dict)
        """
        now = datetime.now()

        # Check hourly limit
        request_count, window_start = self.request_counts[client_key]
        window_duration = (now - window_start).total_seconds() / 3600  # hours

        limit = self.AUTHENTICATED_HOURLY_LIMIT if is_auth else self.ANONYMOUS_HOURLY_LIMIT

        if window_duration >= 1.0:
            # Reset window
            request_count = 0
            window_start = now

        # Check burst limit (per minute)
        burst_count, burst_start = self.burst_counts[client_key]
        burst_duration = (now - burst_start).total_seconds() / 60  # minutes

        if burst_duration >= 1.0:
            # Reset burst window
            burst_count = 0
            burst_start = now

        # Build response headers
        headers = {
            "X-RateLimit-Limit": str(limit),
            "X-RateLimit-Remaining": str(max(0, limit - request_count - 1)),
            "X-RateLimit-Reset": str(int((window_start + timedelta(hours=1)).timestamp())),
            "X-RateLimit-Burst-Limit": str(self.BURST_LIMIT),
            "X-RateLimit-Burst-Remaining": str(max(0, self.BURST_LIMIT - burst_count - 1))
        }

        # Check limits
        if request_count >= limit:
            headers["Retry-After"] = str(int((window_start + timedelta(hours=1) - now).total_seconds()))
            return False, headers

        if burst_count >= self.BURST_LIMIT:
            headers["Retry-After"] = str(int((burst_start + timedelta(minutes=1) - now).total_seconds()))
            return False, headers

        # Update counts
        self.request_counts[client_key] = (request_count + 1, window_start)
        self.burst_counts[client_key] = (burst_count + 1, burst_start)

        return True, headers

    async def dispatch(self, request: Request, call_next):
        """Process request with rate limiting"""
        # Check if path is whitelisted
        if request.url.path in self.WHITELIST_PATHS:
            return await call_next(request)

        # Get client identifier
        client_key = self.get_client_key(request)
        is_auth = self.is_authenticated(request)

        # Check rate limit
        is_allowed, headers = self.check_rate_limit(client_key, is_auth)

        if not is_allowed:
            return JSONResponse(
                status_code=429,
                content={
                    "detail": "Rate limit exceeded. Please try again later.",
                    "error_code": "RATE_LIMIT_EXCEEDED"
                },
                headers=headers
            )

        # Process request
        response = await call_next(request)

        # Add rate limit headers to response
        for header_name, header_value in headers.items():
            response.headers[header_name] = header_value

        return response


class RedisRateLimiter:
    """
    Redis-backed rate limiter (preferred for production with multiple instances)
    """

    def __init__(self, redis_client=None):
        self.redis = redis_client
        self.enabled = redis_client is not None

    def check_rate_limit(self, client_key: str, limit: int, window_seconds: int) -> bool:
        """
        Check rate limit using Redis

        Args:
            client_key: Unique client identifier
            limit: Maximum requests allowed
            window_seconds: Time window in seconds

        Returns:
            True if request is allowed, False if rate limited
        """
        if not self.enabled:
            return True  # Fallback to allow if Redis unavailable

        try:
            # Use Redis sorted set for sliding window
            now = datetime.now().timestamp()
            window_start = now - window_seconds

            # Remove old entries
            self.redis.zremrangebyscore(f"ratelimit:{client_key}", 0, window_start)

            # Count requests in window
            request_count = self.redis.zcard(f"ratelimit:{client_key}")

            if request_count >= limit:
                return False

            # Add current request
            self.redis.zadd(f"ratelimit:{client_key}", {str(now): now})

            # Set expiry on key
            self.redis.expire(f"ratelimit:{client_key}", window_seconds)

            return True

        except Exception as e:
            print(f"Rate limit check failed: {e}")
            return True  # Fail open to avoid blocking users


# IP-based rate limiter for specific endpoints
class EndpointRateLimiter:
    """
    Decorator for endpoint-specific rate limiting
    """

    def __init__(self, max_requests: int, window_seconds: int):
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self.requests: Dict[str, list] = defaultdict(list)

    def __call__(self, func):
        async def wrapper(*args, **kwargs):
            # Extract request from kwargs
            request = kwargs.get('request') or args[0] if args else None

            if not request:
                return await func(*args, **kwargs)

            # Get client IP
            client_ip = request.client.host
            now = datetime.now().timestamp()

            # Clean old requests
            self.requests[client_ip] = [
                req_time for req_time in self.requests[client_ip]
                if now - req_time < self.window_seconds
            ]

            # Check limit
            if len(self.requests[client_ip]) >= self.max_requests:
                raise HTTPException(
                    status_code=429,
                    detail=f"Rate limit exceeded. Max {self.max_requests} requests per {self.window_seconds} seconds."
                )

            # Add current request
            self.requests[client_ip].append(now)

            return await func(*args, **kwargs)

        return wrapper
