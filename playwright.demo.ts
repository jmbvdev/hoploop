import { defineConfig } from "@playwright/test";
const origin = "http://127.0.0.1:4189";
export default defineConfig({
	testDir: "tests",
	testMatch: "**/public-demo.e2e.ts",
	reporter: "line",
	workers: 1,
	use: {
		baseURL: origin,
		channel: "chrome",
		launchOptions: { chromiumSandbox: true },
	},
	webServer: {
		url: origin,
		command:
			"node node_modules/vite/bin/vite.js preview --outDir netlify-demo --host 127.0.0.1 --port 4189 --strictPort",
	},
});
