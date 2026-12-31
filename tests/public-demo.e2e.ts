import { expect, test } from "@playwright/test";
for (const width of [390, 1280])
	test(`Public demo stays on device at ${width}`, async ({
		page,
		context,
		baseURL,
	}) => {
		const issues: string[] = [];
		page.on("pageerror", (err) => issues.push(err.message));
		context.on("request", (r) => {
			if (
				!r.url().startsWith(`${baseURL}/`) ||
				r.url().includes("/api/") ||
				r.method() !== "GET"
			)
				issues.push(r.url());
		});
		const click = (name: string) =>
			page.getByRole("button", { name, exact: true }).click();
		await page.setViewportSize({ width, height: 800 });
		page.on("requestfailed", (r) => issues.push(r.url()));
		page.on("console", (m) => {
			if (m.type() === "error") issues.push(m.text());
		});
		await page.goto("/");
		await expect(page.getByText(/Sign in|Recruiter|Manual mode/i)).toHaveCount(
			0,
		);
		await click("Play sample");
		await click("Mark visited");
		await click("Close");
		await click("Spend less");
		await click("Apply revision");
		await click("My trips");
		await click("Plan a walk in Budapest");
		await click("Skip character");
		await page.getByLabel("First day").fill("2027-01-15");
		await click("Continue →");
		await page.getByLabel("Budget · EUR").fill("35");
		await click("Continue →");
		await click("Confirm and generate");
		await expect(page.getByText("Your adventure / Budapest")).toBeVisible();
		await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
		await context.setOffline(true);
		await page.reload();
		await click("My trips");
		await expect(page.getByText("Saved adventures")).toBeVisible();
		await page.getByText("Clear saved trips", { exact: true }).click();
		await click("Delete all demo data");
		await click("My trips");
		await expect(page.getByText("Saved adventures")).toHaveCount(0);
		expect(issues).toEqual([]);
	});
