from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    # Application
    APP_NAME: str = "SPA - Sephora Personal Assistant"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = True
    ENVIRONMENT: str = "development"

    # Server
    HOST: str = "0.0.0.0"
    PORT: int = 8000

    # Database - MySQL
    DATABASE_URL: str = ""  # REQUIRED: Set via environment variable
    DATABASE_POOL_SIZE: int = 10
    DATABASE_MAX_OVERFLOW: int = 20

    # Security
    SECRET_KEY: str = ""  # REQUIRED: Set via environment variable - use a strong random key
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    # Okta OAuth Configuration
    OKTA_DOMAIN: str = "sephoraus.okta.com"
    OKTA_CLIENT_ID: str = ""  # To be configured from Okta admin console
    OKTA_CLIENT_SECRET: str = ""  # To be configured from Okta admin console
    OKTA_REDIRECT_URI: str = "http://localhost:8000/api/auth/okta/callback"
    OKTA_ISSUER: str = "https://sephoraus.okta.com/oauth2/default"

    # CORS
    ALLOWED_ORIGINS: str = "http://localhost:5173,http://localhost:3000"

    @property
    def allowed_origins_list(self) -> List[str]:
        return [origin.strip() for origin in self.ALLOWED_ORIGINS.split(",")]

    # External Services
    SONARQUBE_URL: str = ""
    SONARQUBE_TOKEN: str = ""

    JIRA_URL: str = ""
    JIRA_USERNAME: str = ""
    JIRA_PASSWORD: str = ""

    # Jira Integration (on-premise, Bearer PAT auth)
    JIRA_SERVER: str = "https://jira.sephora.com"
    JIRA_EMAIL: str = ""
    JIRA_API_TOKEN: str = ""
    JIRA_PROJECT: str = "PDE"

    # GitHub Integration
    GITHUB_TOKEN: str = ""
    GITHUB_ORG: str = ""

    DATADOG_API_KEY: str = ""
    DATADOG_APP_KEY: str = ""

    GRAFANA_URL: str = ""
    GRAFANA_TOKEN: str = ""

    PROMETHEUS_URL: str = ""

    SLACK_BOT_TOKEN: str = ""
    SLACK_SIGNING_SECRET: str = ""

    # AI/OpenAI
    OPENAI_API_KEY: str = ""
    OPENAI_MODEL: str = "gpt-4"

    # Anthropic Claude (for WBS generation)
    ANTHROPIC_API_KEY: str = ""

    # Confluence (for README sync)
    CONFLUENCE_URL: str = ""
    CONFLUENCE_EMAIL: str = ""
    CONFLUENCE_TOKEN: str = ""

    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()
