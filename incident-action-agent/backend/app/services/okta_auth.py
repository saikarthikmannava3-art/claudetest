"""
Okta OAuth 2.0 / OpenID Connect Authentication Service
"""
from authlib.integrations.starlette_client import OAuth
from starlette.config import Config
from app.core.config import settings
import httpx
from typing import Optional, Dict

# Initialize OAuth
config = Config(environ={
    "OKTA_CLIENT_ID": settings.OKTA_CLIENT_ID,
    "OKTA_CLIENT_SECRET": settings.OKTA_CLIENT_SECRET,
})

oauth = OAuth(config)


def register_okta_oauth():
    """Register Okta OAuth client"""
    if not settings.OKTA_DOMAIN or not settings.OKTA_CLIENT_ID:
        print("Warning: Okta credentials not configured. Okta SSO will not be available.")
        return None

    okta = oauth.register(
        name='okta',
        client_id=settings.OKTA_CLIENT_ID,
        client_secret=settings.OKTA_CLIENT_SECRET,
        server_metadata_url=f'https://{settings.OKTA_DOMAIN}/oauth2/default/.well-known/openid-configuration',
        client_kwargs={
            'scope': 'openid profile email'
        }
    )
    return okta


async def verify_okta_token(token: str) -> Optional[Dict]:
    """
    Verify Okta ID token and return user info
    """
    try:
        async with httpx.AsyncClient() as client:
            # Get user info from Okta
            response = await client.get(
                f'https://{settings.OKTA_DOMAIN}/oauth2/default/v1/userinfo',
                headers={'Authorization': f'Bearer {token}'}
            )

            if response.status_code == 200:
                return response.json()
            else:
                return None

    except Exception as e:
        print(f"Error verifying Okta token: {e}")
        return None


async def get_okta_user_info(access_token: str) -> Optional[Dict]:
    """
    Fetch user information from Okta using access token
    """
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f'https://{settings.OKTA_DOMAIN}/oauth2/default/v1/userinfo',
                headers={'Authorization': f'Bearer {access_token}'}
            )

            if response.status_code == 200:
                user_info = response.json()
                return {
                    'email': user_info.get('email'),
                    'name': user_info.get('name'),
                    'sub': user_info.get('sub'),  # Okta user ID
                    'preferred_username': user_info.get('preferred_username'),
                }
            else:
                return None

    except Exception as e:
        print(f"Error fetching Okta user info: {e}")
        return None
