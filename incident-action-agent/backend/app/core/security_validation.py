"""
Security validation utilities for application startup.

This module validates that required security configurations are properly set
before the application starts, preventing deployment with insecure defaults.
"""
import logging
from typing import List, Tuple
from app.core.config import settings

logger = logging.getLogger(__name__)


class SecurityValidationError(Exception):
    """Raised when security validation fails."""
    pass


def validate_required_secrets() -> Tuple[bool, List[str]]:
    """
    Validate that all required secrets are configured.

    Returns:
        Tuple of (is_valid, list_of_errors)
    """
    errors = []

    # Critical secrets that must be set
    if not settings.DATABASE_URL:
        errors.append("DATABASE_URL is not configured. Set this environment variable.")

    if not settings.SECRET_KEY:
        errors.append("SECRET_KEY is not configured. Generate with: openssl rand -hex 32")

    # Check for insecure default values
    if settings.SECRET_KEY == "your-secret-key-change-this-in-production":
        errors.append("SECRET_KEY is using the default value. This is INSECURE!")

    if settings.SECRET_KEY and len(settings.SECRET_KEY) < 32:
        errors.append("SECRET_KEY is too short. Use at least 32 characters (256 bits).")

    # Validate database URL doesn't contain obvious test values
    if settings.DATABASE_URL:
        if "CHANGE_THIS" in settings.DATABASE_URL:
            errors.append("DATABASE_URL contains placeholder text. Set real credentials.")
        if "localhost" in settings.DATABASE_URL and settings.ENVIRONMENT == "production":
            errors.append("DATABASE_URL points to localhost in production environment.")

    return len(errors) == 0, errors


def validate_production_config() -> Tuple[bool, List[str]]:
    """
    Validate production-specific configurations.

    Returns:
        Tuple of (is_valid, list_of_warnings)
    """
    warnings = []

    if settings.ENVIRONMENT == "production":
        if settings.DEBUG:
            warnings.append("DEBUG mode is enabled in production. This should be False.")

        if "localhost" in settings.ALLOWED_ORIGINS:
            warnings.append("ALLOWED_ORIGINS includes localhost in production.")

        if not settings.OKTA_CLIENT_ID or not settings.OKTA_CLIENT_SECRET:
            warnings.append("Okta OAuth is not configured. SSO will not work.")

    return len(warnings) == 0, warnings


def validate_all() -> None:
    """
    Run all security validations and raise exception if critical checks fail.

    Raises:
        SecurityValidationError: If any critical validation fails
    """
    logger.info("Running security validation checks...")

    # Check required secrets
    secrets_valid, secret_errors = validate_required_secrets()
    if not secrets_valid:
        error_msg = "Security validation FAILED:\n" + "\n".join(f"  ❌ {err}" for err in secret_errors)
        logger.error(error_msg)
        raise SecurityValidationError(error_msg)

    logger.info("✅ All required secrets are configured")

    # Check production config (warnings only)
    prod_valid, prod_warnings = validate_production_config()
    if not prod_valid:
        warning_msg = "Production configuration warnings:\n" + "\n".join(f"  ⚠️  {warn}" for warn in prod_warnings)
        logger.warning(warning_msg)
    else:
        logger.info("✅ Production configuration looks good")

    logger.info("Security validation completed successfully")


def print_security_checklist() -> None:
    """Print a security checklist for manual verification."""
    print("\n" + "="*70)
    print("🔐 SECURITY CHECKLIST - Please verify:")
    print("="*70)
    print("\n✅ Configuration:")
    print(f"   - Environment: {settings.ENVIRONMENT}")
    print(f"   - Debug mode: {settings.DEBUG}")
    print(f"   - Database configured: {'Yes' if settings.DATABASE_URL else 'No'}")
    print(f"   - Secret key configured: {'Yes' if settings.SECRET_KEY else 'No'}")
    print(f"   - Okta SSO configured: {'Yes' if settings.OKTA_CLIENT_ID else 'No'}")

    print("\n✅ External Integrations:")
    print(f"   - GitHub: {'Configured' if settings.GITHUB_TOKEN else 'Not configured'}")
    print(f"   - Jira: {'Configured' if settings.JIRA_API_TOKEN else 'Not configured'}")
    print(f"   - Confluence: {'Configured' if settings.CONFLUENCE_TOKEN else 'Not configured'}")

    print("\n⚠️  Remember:")
    print("   - Never commit .env files to git")
    print("   - Rotate secrets every 90 days")
    print("   - Use AWS Secrets Manager in production")
    print("   - Enable 2FA on all service accounts")
    print("="*70 + "\n")
