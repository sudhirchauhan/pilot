"""Run the private cloud preview with a fresh key on each wake."""
import os
import secrets

from django.core.management import execute_from_command_line

if __name__ == "__main__":
    os.environ["DJANGO_SETTINGS_MODULE"] = "settings"
    os.environ["DJANGO_SECRET_KEY"] = secrets.token_urlsafe(48)
    execute_from_command_line(["preview", "runserver", "0.0.0.0:3000", "--noreload", "--insecure"])
