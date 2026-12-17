"""Guest HTTP contract tests."""
from django.core.cache import cache
from django.test import SimpleTestCase


class GuestTests(SimpleTestCase):
    """Verify public access boundaries."""

    def setUp(self):
        """Isolate rate counters."""
        cache.clear()

    def test_page(self):
        """Check public metadata and security headers."""
        response = self.client.get("/?campaign=test")
        self.assertContains(response, 'href="http://testserver/"')
        self.assertEqual(response["X-Frame-Options"], "DENY")
        self.assertIn("default-src 'self'", response["Content-Security-Policy"])
        self.assertTrue(response["X-Request-ID"])

    def test_check(self):
        """Only a single valid challenge receives an uncached confirmation."""
        path = "/play/check/"
        nonce = "a" * 32
        for value in ["", "invalid", [nonce, nonce]]:
            self.assertEqual(self.client.get(path, {"nonce": value}).status_code, 400)
        self.assertEqual(self.client.post(path).status_code, 405)
        response = self.client.get(path, {"nonce": nonce})
        self.assertEqual(response.status_code, 204)
        self.assertEqual(response["X-Play-Nonce"], nonce)
        self.assertIn("no-store", response["Cache-Control"])
        self.assertFalse(response.cookies)

    def test_health(self):
        """Render readiness must not issue a guest confirmation."""
        response = self.client.get("/health/")
        self.assertEqual(response.content, b"ok")
        self.assertNotIn("X-Play-Nonce", response)
        self.assertIn("no-store", response["Cache-Control"])
        self.assertEqual(self.client.post("/health/").status_code, 405)
