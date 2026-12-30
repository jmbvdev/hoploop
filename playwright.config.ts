import { defineConfig } from "@playwright/test";
export default defineConfig({
	testDir: "tests",
	testMatch: "**/*.spec.ts",
	workers: 1,
	reporter: "line",
	timeout: 20000,
	use: {
		baseURL: "http://127.0.0.1:4179",
		browserName: "chromium",
		channel: "chrome",
		launchOptions: { chromiumSandbox: true },
		reducedMotion: "reduce",
	},
	webServer: {
		command: "node server/main.ts",
		url: "http://127.0.0.1:4179",
		env: {
			PORT: "4179",
			HOP_TEST: "1",
			LOCAL_AI: "0",
			ADMIN_SECRET: "isolated-test-environment-only-admin-key",
		},
	},
});
