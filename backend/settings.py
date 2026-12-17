"""Local episode service settings."""
import os
from pathlib import Path

BASE = Path(__file__).resolve().parent
SECRET_KEY = os.environ["DJANGO_SECRET_KEY"]
DEBUG = os.getenv("DJANGO_DEBUG") == "1"
ALLOWED_HOSTS = ["localhost", "127.0.0.1", "[::1]"]
if preview_host := os.getenv("CODEX_PREVIEW_HOST"):
    ALLOWED_HOSTS.append(preview_host)
if render_host := os.getenv("RENDER_EXTERNAL_HOSTNAME"):
    ALLOWED_HOSTS.append(render_host)
    SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
    SESSION_COOKIE_SECURE = CSRF_COOKIE_SECURE = True
ROOT_URLCONF = "apps.episode.urls"
INSTALLED_APPS = ["django.contrib.staticfiles", "apps.episode"]
MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "apps.episode.middleware.request_context",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
]
STATIC_ROOT = BASE / "staticfiles"
if render_host:
    MIDDLEWARE.insert(1, "whitenoise.middleware.WhiteNoiseMiddleware")
DATABASES = {"default": {"ENGINE": "django.db.backends.sqlite3", "NAME": BASE / "local.sqlite3"}}
TEMPLATES = [{"BACKEND": "django.template.backends.django.DjangoTemplates", "DIRS": [BASE / "templates"]}]
STATIC_URL = "/static/"
STATICFILES_DIRS = [BASE / "static", ("src", BASE.parent / "game/src"), ("content", BASE.parent / "game/content")]
LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "handlers": {"console": {"class": "logging.StreamHandler"}},
    "loggers": {
        "episode": {"handlers": ["console"], "level": "INFO", "propagate": False},
        "django.server": {"handlers": [], "propagate": False},
    },
}
