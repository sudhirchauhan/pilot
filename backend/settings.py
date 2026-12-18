"""Local prototype settings. Serve static files separately in production."""
import os
import secrets
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SECRET_KEY = os.environ.get("DJANGO_SECRET_KEY") or secrets.token_hex(32)
DEBUG = os.getenv("LOCAL_DEV") == "1"
ALLOWED_HOSTS = os.getenv("GAME_HOSTS", "localhost,127.0.0.1").split(",")
ROOT_URLCONF = "backend.apps.episode.views"
INSTALLED_APPS = ["django.contrib.staticfiles", "backend.apps.episode"]
MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "backend.apps.episode.views.headers",
]
STATIC_URL = "/static/"
STATICFILES_DIRS = [ROOT / "static"]
STATIC_ROOT = ROOT / "staticfiles"
TEMPLATES = [{"BACKEND": "django.template.backends.django.DjangoTemplates",
              "DIRS": [ROOT / "templates"]}]

if os.getenv("RENDER_EXTERNAL_HOSTNAME"):
    ALLOWED_HOSTS.append(os.environ["RENDER_EXTERNAL_HOSTNAME"])
    SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
    CSRF_COOKIE_SECURE = True
    SESSION_COOKIE_SECURE = True
