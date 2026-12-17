"""Local process request limits."""
import time
from hashlib import sha256

from django.core.cache import cache


def within_limit(request, limit):
    """Count requests per address and route in a fixed minute."""
    address = sha256(request.META["REMOTE_ADDR"].encode()).hexdigest()
    key = f"{request.resolver_match.url_name}:{address}:{int(time.time() // 60)}"
    cache.add(key, 0, timeout=65)
    return cache.incr(key) <= limit
