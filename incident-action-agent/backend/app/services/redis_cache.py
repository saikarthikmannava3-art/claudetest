"""
Redis Caching Service - Production-ready caching for API responses
"""
import redis
import json
import hashlib
from typing import Optional, Any
from functools import wraps
from app.core.config import settings


class RedisCache:
    """Redis caching service with automatic serialization"""

    def __init__(self):
        # Connect to Redis (adjust host/port for your environment)
        self.redis_client = redis.Redis(
            host=getattr(settings, 'REDIS_HOST', 'localhost'),
            port=getattr(settings, 'REDIS_PORT', 6379),
            db=getattr(settings, 'REDIS_DB', 0),
            decode_responses=True,
            socket_connect_timeout=2,
            socket_timeout=2
        )
        self.enabled = self._check_connection()

    def _check_connection(self) -> bool:
        """Check if Redis is available"""
        try:
            self.redis_client.ping()
            print("✓ Redis connected successfully")
            return True
        except (redis.ConnectionError, redis.TimeoutError) as e:
            print(f"⚠️ Redis not available, caching disabled: {e}")
            return False

    def _make_key(self, prefix: str, *args, **kwargs) -> str:
        """Generate cache key from function arguments"""
        # Create a unique key from arguments
        key_data = f"{prefix}:{str(args)}:{str(sorted(kwargs.items()))}"
        key_hash = hashlib.md5(key_data.encode()).hexdigest()
        return f"spa:{prefix}:{key_hash}"

    def get(self, key: str) -> Optional[Any]:
        """Get value from cache"""
        if not self.enabled:
            return None

        try:
            value = self.redis_client.get(key)
            if value:
                return json.loads(value)
        except Exception as e:
            print(f"Redis get error: {e}")
        return None

    def set(self, key: str, value: Any, ttl: int = 3600):
        """Set value in cache with TTL (seconds)"""
        if not self.enabled:
            return False

        try:
            serialized = json.dumps(value)
            self.redis_client.setex(key, ttl, serialized)
            return True
        except Exception as e:
            print(f"Redis set error: {e}")
            return False

    def delete(self, key: str):
        """Delete key from cache"""
        if not self.enabled:
            return False

        try:
            self.redis_client.delete(key)
            return True
        except Exception as e:
            print(f"Redis delete error: {e}")
            return False

    def clear_pattern(self, pattern: str):
        """Clear all keys matching pattern"""
        if not self.enabled:
            return False

        try:
            keys = self.redis_client.keys(f"spa:{pattern}:*")
            if keys:
                self.redis_client.delete(*keys)
            return True
        except Exception as e:
            print(f"Redis clear pattern error: {e}")
            return False


# Global cache instance
cache = RedisCache()


def cached(prefix: str, ttl: int = 3600):
    """
    Decorator for caching function results in Redis

    Usage:
        @cached(prefix="github_repos", ttl=1800)
        async def get_repos():
            ...
    """
    def decorator(func):
        @wraps(func)
        async def wrapper(*args, **kwargs):
            # Generate cache key
            cache_key = cache._make_key(prefix, *args, **kwargs)

            # Try to get from cache
            cached_result = cache.get(cache_key)
            if cached_result is not None:
                print(f"✓ Cache HIT: {prefix}")
                return cached_result

            # Cache miss - call function
            print(f"✗ Cache MISS: {prefix}")
            result = await func(*args, **kwargs)

            # Store in cache
            cache.set(cache_key, result, ttl)

            return result

        return wrapper
    return decorator


# Cache TTL constants (seconds)
class CacheTTL:
    REPOS = 1800  # 30 minutes
    BRANCHES = 900  # 15 minutes
    WORKFLOWS = 300  # 5 minutes
    JIRA_PROJECTS = 3600  # 1 hour
    JIRA_ISSUES = 600  # 10 minutes
    USER_DATA = 1800  # 30 minutes
