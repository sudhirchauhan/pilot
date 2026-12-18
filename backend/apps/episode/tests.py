"""Connectivity and page contract tests."""
from django.core.cache import cache
from django.test import SimpleTestCase


class GateTests(SimpleTestCase):
    """Check launch metadata, input boundaries and caching."""
    def test_launch(self):
        """Serve a crawlable title with protected browser capabilities."""
        response = self.client.get("/")
        self.assertContains(response, "<title>Explore Ayodhya")
        self.assertIn("camera=()", response["Permissions-Policy"])

    def test_checks(self):
        """Only fresh valid challenges can succeed."""
        cache.clear()
        self.assertEqual(self.client.get("/connection/").status_code, 400)
        self.assertEqual(self.client.post("/connection/").status_code, 405)
        query = {"nonce": "a" * 32}
        response = self.client.get("/connection/", query)
        self.assertEqual(response.json(), query)
        self.assertIn("no-store", response["Cache-Control"])
        cache.set("checks:127.0.0.1", 180)
        self.assertEqual(self.client.get("/connection/", query).status_code, 429)
        cache.clear()


class TurnTests(SimpleTestCase):
    """Keep unsafe model text, errors and unauthorized audio out of the game."""
    def test_intent_boundary(self):
        """Exercise the validator without recording or contacting the provider."""
        from unittest.mock import patch
        from . import services

        data = {"text": "Namaste", "locale": "hi", "scene": "Jayanta"}
        cache.clear()
        with patch.object(services, "enabled", return_value=True), patch.object(services, "_post") as post:
            self.assertEqual(self.client.post("/turn/", data).status_code, 403)
            post.assert_not_called()
            headers = {"X-Voice-Consent": "yes"}
            for label, expected in [("welcome", "welcome"), ("grant_reward", "fallback")]:
                post.return_value = {"choices": [{"message": {"content": label}}]}
                response = self.client.post("/turn/", data, headers=headers)
                self.assertEqual(response.json(), {"intent": expected})
            post.side_effect = TimeoutError()
            self.assertEqual(self.client.post("/turn/", data, headers=headers).status_code, 503)

    def test_clip_and_csrf(self):
        """Validate that audio returns only a draft and CSRF is required."""
        from unittest.mock import patch
        from django.core.files.uploadedfile import SimpleUploadedFile
        from django.test import Client
        from . import services

        with patch.object(services, "enabled", return_value=True), patch.object(services, "_post") as post:
            client = Client(enforce_csrf_checks=True)
            headers = {"X-Voice-Consent": "yes"}
            data = {"locale": "en", "scene": "Malati"}
            self.assertEqual(client.post("/turn/", data, headers=headers).status_code, 403)
            client.get("/")
            headers["X-CSRFToken"] = client.cookies["csrftoken"].value
            data["clip"] = SimpleUploadedFile("turn.webm", b"sample", content_type="audio/webm")
            post.return_value = {"text": "Where are the flowers?"}
            response = client.post("/turn/", data, headers=headers)
            self.assertEqual(response.json(), {"draft": "Where are the flowers?"})
            self.assertEqual(post.call_count, 1)

    def test_turn_context(self):
        """Only trusted scene vocabulary may enter the classifier instructions."""
        from unittest.mock import patch
        from . import services

        cache.clear()
        data = {"locale": "hi", "scene": "Malati", "text": "कितने फूल?",
                "activity": "bloom", "milestone": "one"}
        with patch.object(services, "enabled", return_value=True), patch.object(services, "_post") as post:
            post.return_value = {"choices": [{"message": {"content": "help"}}]}
            headers = {"X-Voice-Consent": "yes"}
            response = self.client.post("/turn/", data, headers=headers)
            self.assertEqual(response.json()["intent"], "help")
            self.assertIn(b"scene fact: bloom", post.call_args.args[1])
            data["activity"] = "change_rules"
            self.assertEqual(self.client.post("/turn/", data, headers=headers).status_code, 400)
            post.assert_called_once()
