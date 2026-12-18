"""Public page and short-lived connectivity challenge."""
import re
import uuid

from django.core.cache import cache
from django.http import JsonResponse
from django.shortcuts import render
from django.urls import path
from django.views.decorators.cache import never_cache
from django.views.decorators.http import require_GET, require_POST
from . import services


def headers(get_response):
    """Restrict browser capabilities and identify requests without player data."""
    def handle(request):
        """Attach headers to the outgoing response."""
        response = get_response(request)
        response["X-Request-ID"] = uuid.uuid4().hex
        response["Permissions-Policy"] = "camera=(), microphone=" + ("(self)" if services.enabled() else "()")
        response["Content-Security-Policy"] = (
            "default-src 'self'; img-src 'self' data: blob:; "
            "style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'"
        )
        return response
    return handle


@require_GET
def episode(request):
    """Render the public entry point without granting play."""
    return render(request, "episode.html", {"voice": services.enabled()})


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



@never_cache
@require_POST
def turn(request):
    """Validate permission, size, locale and role before any paid request."""
    if not services.enabled() or request.headers.get("X-Voice-Consent") != "yes":
        return JsonResponse({"detail": "Unavailable"}, status=403)
    key = "turns:" + request.META.get("REMOTE_ADDR", "")
    cache.add(key, 0, 60)
    if cache.incr(key) > 12:
        return JsonResponse({"detail": "Retry later"}, status=429)
    if int(request.META.get("CONTENT_LENGTH") or 0) > 500000:
        return JsonResponse({"detail": "Too large"}, status=413)
    locale = request.POST.get("locale")
    scene = request.POST.get("scene")
    if locale not in ("en", "hi") or scene not in ("Jayanta", "Malati", "Dhananjaya", "Rama"):
        return JsonResponse({"detail": "Invalid context"}, status=400)
    try:
        clip = request.FILES.get("clip")
        if clip and clip.content_type == "audio/webm" and clip.size <= 480000:
            return JsonResponse({"draft": services.transcribe(clip.read(), locale)})
        text = request.POST.get("text", "").strip()
        if not clip and 0 < len(text) <= 240:
            activity = request.POST.get("activity", "guard")
            milestone = request.POST.get("milestone", "progress")
            if activity not in {"guard", "plant", "shortage", "bloom", "market", "carried",
                                "received", "mango", "invited", "participate"} or milestone not in {
                                    "progress", "one", "code", "ready"}:
                return JsonResponse({"detail": "Invalid context"}, status=400)
            return JsonResponse({"intent": services.classify(text, scene, locale, activity, milestone)})
    except (OSError, KeyError, IndexError, TypeError, ValueError):
        return JsonResponse({"intent": "fallback"}, status=503)
    return JsonResponse({"detail": "Invalid turn"}, status=400)


urlpatterns = [
    path("", episode), path("connection/", connection), path("turn/", turn),
]
