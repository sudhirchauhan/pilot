export default {
  testDir: "tests/e2e",
  timeout: 60000,
  use: {
    baseURL: "http://127.0.0.1:8081",
    launchOptions: {
      executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
      args: ["--enable-unsafe-swiftshader"],
    },
  },
  webServer: {
    command:
      "LOCAL_DEV=1 .venv/bin/python -m django runserver 127.0.0.1:8081 --settings=backend.settings --noreload",
    url: "http://127.0.0.1:8081",
  },
};
