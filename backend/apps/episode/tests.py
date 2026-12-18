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
