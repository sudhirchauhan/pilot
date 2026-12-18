"""Public page and short-lived connectivity challenge."""
import re
import uuid

from django.core.cache import cache
from django.http import JsonResponse
from django.shortcuts import render
from django.urls import path
from django.views.decorators.cache import never_cache
from django.views.decorators.http import require_GET


def headers(get_response):
    """Restrict browser capabilities and identify requests without player data."""
    def handle(request):
        """Attach headers to the outgoing response."""
        response = get_response(request)
        response["X-Request-ID"] = uuid.uuid4().hex
        response["Permissions-Policy"] = "camera=(), microphone=()"
        response["Content-Security-Policy"] = (
            "default-src 'self'; img-src 'self' data: blob:; "
            "style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'"
        )
        return response
    return handle


@require_GET
def episode(request):
    """Render the public entry point without granting play."""
    return render(request, "episode.html")


@never_cache
@require_GET
def connection(request):
    """Echo a fresh challenge with a per-worker burst limit."""
    key = "checks:" + request.META.get("REMOTE_ADDR", "")
    cache.add(key, 0, 60)
    if cache.incr(key) > 180:
        return JsonResponse({"detail": "Retry later"}, status=429)
    nonce = request.GET.get("nonce", "")
    if not re.fullmatch("[0-9a-f]{32}", nonce):
        return JsonResponse({"detail": "Invalid nonce"}, status=400)
    return JsonResponse({"nonce": nonce})


urlpatterns = [path("", episode), path("connection/", connection)]
