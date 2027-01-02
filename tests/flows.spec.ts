import { openSavedParkWalk, planLocalParkWalk } from "./parkWalk.ts";
import { expect, test, type Page } from "@playwright/test";
const click = (page: Page, name: string) =>
	page.getByRole("button", { name, exact: true }).click();

async function enterParkRequest(page: Page) {
	await page.goto("/");
	await click(page, "My trips");
	await planLocalParkWalk(page);
	await page.getByText("Type or speak a request").click();
	await page
		.getByLabel("Trip request")
		.fill("Budapest 2027-01-15 to 2027-01-16, 2 people, €40 architecture");
	await click(page, "Suggest fields");
	await expect(page.getByText("people · 2")).toBeVisible();
	await click(page, "Use suggestions and review");
}

test("a typed request is reviewed before a credit is consumed", async ({
	page,
}) => {
	await page.setViewportSize({ width: 360, height: 800 });
	await enterParkRequest(page);
	await click(page, "Trip");
	await expect(page.getByLabel("First day")).toHaveValue("2027-01-15");
	await expect(page.getByLabel("People")).toHaveValue("2");
	await click(page, "Review");
	await click(page, "Confirm and generate");
	await expect(page.getByText(/Chapter 2 ·/)).toBeVisible();
	expect(
		await page.evaluate(() => document.documentElement.scrollWidth),
	).toBeLessThanOrEqual(360);
});

test("retrying a plan keeps its request key until the traveler edits the trip", async ({
	page,
}) => {
	const keys: string[] = [];
	await page.route("**/api/generate", async (route) => {
		keys.push(route.request().postDataJSON().key);
		await route.fulfill({
			status: 503,
			json: { error: "Try again" },
		});
	});
	await enterParkRequest(page);
	await click(page, "Review");

	async function attempt() {
		await click(page, "Confirm and generate");
		await expect(page.getByRole("status")).toHaveText("Try again");
	}

	await attempt();
	await attempt();
	await click(page, "Trip");
	await page.getByLabel("People").fill("3");
	await click(page, "Review");
	await attempt();

	expect(keys).toHaveLength(3);
	expect(keys[0]).toBeTruthy();
	expect(keys[1]).toBe(keys[0]);
	expect(keys[2]).toBeTruthy();
	expect(keys[2]).not.toBe(keys[0]);
});

test("request requires a manual decision and yields a local limited link", async ({
	page,
}) => {
	await page.goto("/");
	await click(page, "Settings and privacy");
	await click(page, "Are you a recruiter? Request private demo access");
	await page.getByLabel("Full name").fill("Demo Example");
	await page.getByLabel("Professional email").fill("tester@example.invalid");
	await page.getByLabel("Company or agency").fill("Fictional");
	await click(page, "Request review");
	await expect(page.getByRole("status")).toContainText("saved");
	await click(page, "Sign in");
	await page.getByLabel("Username").fill("testadmin");
	await page.getByLabel(/Password/).fill("local-only-fiction");
	await click(page, "Create free account");
	await click(page, "testadmin");
	await page.getByText("Administrator").click();
	await page
		.getByLabel("Local admin secret")
		.fill("isolated-test-environment-only-admin-key");
	await click(page, "Verify");
	await click(page, "Review requests");
	await click(page, "approve");
	await expect(page.getByRole("status")).toContainText(/#invite=[\w-]{43}/);
	await click(page, "revoke");
	await expect(page.getByRole("status")).toContainText("Updated");
});
test("ticket savings are previewed and undo restores the original amount", async ({
	page,
}) => {
	await page.goto("/");
	await openSavedParkWalk(page);
	await click(page, "Spend less");
	await expect(page.getByText(/€13.40 → €0.00/)).toBeVisible();
	await click(page, "Apply revision");
	await expect(page.getByText(/€0.00 tickets/)).toBeVisible();
	await click(page, "Undo revision");
	await expect(page.getByText(/€13.40 tickets/)).toBeVisible();
});

test("A signed-in traveler can sync a worldwide itinerary and restore it from the server", async ({
	page,
}) => {
	await page.goto("/");
	await click(page, "Sign in");
	await page.getByLabel("Username").fill("worldtester");
	await page.getByLabel(/Password/).fill("fictional-test-user");
	await click(page, "Create free account");
	await expect(page.getByRole("button", { name: "worldtester" })).toBeVisible();
	await click(page, "Hermit");
	await click(page, "Choose a destination");
	await page.getByRole("searchbox").fill("Lisbon");
	await click(page, "Plan my trip");
	await click(page, "Continue");
	await click(page, "Continue");
	await click(page, "Create my itinerary");
	// A slow screen transition can allow a previous autosave to finish first.
	const savedVisit = (rating?: number) =>
		page.waitForResponse((response) => {
			if (!response.url().endsWith("/save") || !response.ok()) return false;
			const { trip } = response.request().postDataJSON() as {
				trip: { stops: { done: boolean; rating?: number }[] };
			};
			return trip.stops.some((stop) => stop.done && stop.rating === rating);
		});
	const synced = savedVisit();
	await click(page, "Mark visited");
	await synced;
	await click(page, "Travel journal");
	const ratingSynced = savedVisit(4);
	await click(page, "4 out of 5");
	await ratingSynced;
	await page.evaluate(() => localStorage.clear());
	await page.reload();
	await click(page, "My trips");
	await page.getByText("Lisbon", { exact: false }).first().click();
	await expect(page.getByText(/1\/4 visited/)).toBeVisible();
	await click(page, "Travel journal");
	await expect(
		page.getByRole("button", { name: "4 out of 5", pressed: true }),
	).toBeVisible();
});
