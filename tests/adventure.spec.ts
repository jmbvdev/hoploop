import { openSavedParkWalk } from "./parkWalk.ts";
import { test, expect, type Page } from "@playwright/test";
const btn = (page: Page, name: string) =>
	page.getByRole("button", { name, exact: true });
const failures: string[] = [];
test.beforeEach(async ({ page }) => {
	failures.length = 0;
	page.on("pageerror", (e) => failures.push(e.message));
	page.on("console", (m) => {
		if (["error", "warning"].includes(m.type())) failures.push(m.text());
	});
	page.on("response", (r) => {
		if (r.status() >= 400) failures.push(r.url());
	});
	await page.goto("/");
	await expect(page.getByText("Choose your travel style")).toBeVisible();
});
test.afterEach(() => expect(failures).toEqual([]));
async function layout(page: Page) {
	expect(
		await page.evaluate(
			() => document.documentElement.scrollWidth <= innerWidth,
		),
	).toBe(true);
}
for (const width of [390, 820, 1366])
	test(`walk, journal, replan and undo at ${width}`, async ({
		page,
		context,
	}) => {
		await page.setViewportSize({ width, height: 850 });
		await layout(page);
		await page.screenshot({ path: `test-results/home-${width}.png` });
		await openSavedParkWalk(page);
		await layout(page);
		await page.screenshot({
			path: `test-results/map-${width}.png`,
			fullPage: true,
		});
		await btn(page, "Check location once").click();
		await expect(page.getByRole("status")).toContainText("unavailable", {
			timeout: 10000,
		});
		await btn(page, "Close").click();
		await btn(page, "Mark visited").click();
		await expect(page.getByText("Discovery unlocked")).toBeVisible();
		await btn(page, "Close").click();
		await btn(page, "Travel journal").click();
		await btn(page, "5 out of 5").click();
		await page.getByRole("button", { name: /Back to itinerary/ }).click();
		await btn(page, "What if it rains?").click();
		await btn(page, "Apply revision").click();
		await expect(page.getByText(/1\/2 quests/)).toBeVisible();
		await btn(page, "Undo revision").click();
		await expect(page.getByText(/1\/4 quests/)).toBeVisible();
		await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
		await context.setOffline(true);
		await page.reload();
		await btn(page, "My trips").click();
		await page.getByRole("button", { name: /Budapest .*2027-01-15/ }).click();
		await expect(page.getByText(/1\/4 quests/)).toBeVisible();
		await btn(page, "Mark visited").click();
		await expect(page.getByText(/2\/4 quests/)).toBeVisible();
		await context.setOffline(false);
	});
test("register, create and save a trip and use test checkout", async ({
	page,
}) => {
	await btn(page, "Sign in").click();
	await page.getByLabel("Username").fill("localtester");
	await page.getByLabel(/Password/).fill("fictional-test-user");
	await btn(page, "Create free account").click();
	await expect(btn(page, "localtester")).toBeVisible();
	await btn(page, "My trips").click();
	await expect(page.getByText(/3 free plans left/)).toBeVisible();
	await btn(page, "Plan a walk in Budapest").click();
	await expect(
		page.getByRole("button", { name: /^Architect Buildings/ }),
	).toBeVisible();
	await btn(page, "Skip character").click();
	await page.getByLabel("First day").fill("2027-01-15");
	await btn(page, "Continue →").click();
	await page.getByLabel("Budget · EUR").fill("20");
	await btn(page, "Continue →").click();
	await btn(page, "Confirm and generate").click();
	await expect(page.getByText("Your adventure / Budapest")).toBeVisible();
	const pending = page.waitForResponse(
		(r) => r.url().endsWith("/save") && r.ok(),
	);
	await btn(page, "Mark visited").click();
	await pending;
	await btn(page, "localtester").click();
	await page.getByText(/Monthly pass/).click();
	await btn(page, "Simulate checkout").click();
	await expect(page.getByText(/Test entitlement · Active/)).toBeVisible();
	await page.reload();
	await btn(page, "My trips").click();
	await expect(page.getByText(/2 free plans left/)).toBeVisible();
	await expect(page.getByText(/1 visited/)).toBeVisible();
	await page.getByText(/1 visited/).click();
	await page.context().setOffline(true);
	await expect(page.getByText(/Offline · saved snapshot/)).toBeVisible();
	await btn(page, "Mark visited").click();
	const synced = page.waitForResponse(
		(r) => r.url().endsWith("/save") && r.ok(),
	);
	await page.context().setOffline(false);
	await synced;
	await page.reload();
	await btn(page, "My trips").click();
	await expect(page.getByText(/2 visited/)).toBeVisible();
});
