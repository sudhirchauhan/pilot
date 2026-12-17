"""Public episode and guest availability routes."""
import re

from django.http import HttpResponse
from django.shortcuts import render
from django.urls import path
from django.views.decorators.cache import never_cache
from django.views.decorators.http import require_GET

from .services import within_limit


@require_GET
def episode(request):
    """Serve the public description independently of play authorization."""
    if not within_limit(request, 60):
        return HttpResponse(status=429)
    return render(request, "episode.html", {"canonical": request.build_absolute_uri("/")})


@never_cache
@require_GET
def confirm(request):
    """Bind a successful live response to this browser's one-time challenge."""
    if not within_limit(request, 120):
        return HttpResponse(status=429)
    nonce = request.GET.get("nonce", "")
    if list(request.GET.lists()) != [("nonce", [nonce])] or not re.fullmatch("[a-f0-9]{32}", nonce):
        return HttpResponse(status=400)
    return HttpResponse(status=204, headers={"X-Play-Nonce": nonce})


@require_GET
@never_cache
def health(request):
    """Report process readiness without issuing a play confirmation."""
    return HttpResponse("ok", content_type="text/plain")


urlpatterns = [
    path("", episode, name="episode"),
    path("health/", health, name="health"),
    path("play/check/", confirm, name="confirm"),
]
