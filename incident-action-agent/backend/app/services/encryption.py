import json
import base64
from cryptography.fernet import Fernet
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.backends import default_backend
from app.core.config import settings


class CredentialsEncryption:
    """Service for encrypting and decrypting user credentials"""

    @staticmethod
    def _get_key() -> bytes:
        """Generate encryption key from app secret"""
        # In production, use a proper key management system (e.g., AWS KMS, Azure Key Vault)
        # For now, derive key from SECRET_KEY in settings
        kdf = PBKDF2HMAC(
            algorithm=hashes.SHA256(),
            length=32,
            salt=b'sephora_spa_salt',  # In production, use a proper salt from env
            iterations=100000,
            backend=default_backend()
        )
        key = base64.urlsafe_b64encode(kdf.derive(settings.SECRET_KEY.encode()))
        return key

    @staticmethod
    def encrypt_credentials(credentials_dict: dict) -> str:
        """Encrypt credentials dictionary to string"""
        try:
            key = CredentialsEncryption._get_key()
            fernet = Fernet(key)

            # Convert dict to JSON string
            credentials_json = json.dumps(credentials_dict)

            # Encrypt
            encrypted_bytes = fernet.encrypt(credentials_json.encode())

            # Return as base64 string for storage
            return encrypted_bytes.decode()
        except Exception as e:
            raise ValueError(f"Failed to encrypt credentials: {str(e)}")

    @staticmethod
    def decrypt_credentials(encrypted_str: str) -> dict:
        """Decrypt credentials string to dictionary"""
        try:
            key = CredentialsEncryption._get_key()
            fernet = Fernet(key)

            # Decrypt
            decrypted_bytes = fernet.decrypt(encrypted_str.encode())

            # Convert JSON string back to dict
            credentials_dict = json.loads(decrypted_bytes.decode())

            return credentials_dict
        except Exception as e:
            raise ValueError(f"Failed to decrypt credentials: {str(e)}")
