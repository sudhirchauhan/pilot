import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests/e2e",
  workers: 1,
  timeout: 60000,
  use: {
    baseURL: process.env.EPISODE_URL || "http://127.0.0.1:3195",
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
    reducedMotion: "reduce",
  },
  webServer: process.env.EPISODE_URL
    ? undefined
    : {
        command:
          "DJANGO_DEBUG=1 .venv/bin/python backend/manage.py runserver 127.0.0.1:3195 --noreload",
        port: 3195,
        stderr: "pipe",
      },
});
