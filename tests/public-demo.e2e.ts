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

for (const width of [320, 390, 820, 1366])
	test(
		"Traveler and country selection in Spanish at " + width,
		async ({ page, context, baseURL }) => {
			const requests: string[] = [];
			context.on("request", (r) => {
				if (!r.url().startsWith(baseURL + "/") || r.url().includes("/api/"))
					requests.push(r.url());
			});
			const click = (name: string) =>
				page.getByRole("button", { name, exact: true }).click();
			const layout = async () =>
				expect(
					await page.evaluate(() => document.documentElement.scrollWidth),
				).toBeLessThanOrEqual(width);
			await page.setViewportSize({ width, height: width === 320 ? 660 : 800 });
			await page.goto("/");
			await click("Español");
			await expect(
				page.getByRole("heading", { name: "Elige cómo quieres viajar" }),
			).toBeVisible();
			await expect(page.locator(".character")).toHaveCount(4);
			await layout();
			await page.screenshot({
				path: "test-results/es-" + width + ".png",
				fullPage: true,
			});
			await click("Artesana");
			await expect(page.getByText("Sabores y oficios")).toBeVisible();
			await click("Ermitaño");
			await expect(page.getByText("Sin prisas")).toBeVisible();
			await click("A mi aire");
			await click("Elegir destino");
			await layout();
			await page.getByRole("searchbox").fill("japon");
			await click("Japón");
			await page.getByLabel("Ciudad o zona").fill("Kioto");
			await page.getByLabel("Nombre del personaje").fill("Luna");
			await page
				.getByLabel("Tipo de ruta")
				.selectOption({ label: "Ruta gastronómica" });
			await layout();
			await click("Crear mi itinerario");
			await expect(page.getByText("Un día en Kioto, Japón")).toBeVisible();
			await expect(
				page.getByRole("link", { name: /Google Maps/ }),
			).toHaveAttribute("href", /Kioto/);
			await page.getByLabel("Sitio elegido").fill("Nishiki");
			await page.getByLabel("Nota privada").fill("Fideos");
			await layout();
			await page.screenshot({
				path: "test-results/trip-" + width + ".png",
				fullPage: true,
			});
			await click("Marcar visita");
			await click("English");
			await expect(page.getByText("Your day in Kioto, Japan")).toBeVisible();
			await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
			await context.setOffline(true);
			await page.reload();
			await click("My trips");
			await page.getByText("Kioto, Japan").click();
			await page.getByText("Nishiki").click();
			await expect(page.getByLabel("Private note")).toHaveValue("Fideos");
			await click("Español");
			await page.reload();
			await click("Probar ejemplo");
			await expect(
				page.getByRole("heading", { name: "Plaza de los Héroes" }),
			).toBeVisible();
			await click("Marcar visita");
			await expect(page.getByText("Descubrimiento desbloqueado")).toBeVisible();
			await layout();
			expect(requests).toEqual([]);
		},
	);

test("A traveler can edit stops and start with only a country", async ({
	page,
}) => {
	await page.goto("/");
	const button = (name: string) =>
		page.getByRole("button", { name, exact: true });
	await button("Custom").click();
	await button("Choose a destination").click();
	await page.getByRole("searchbox").fill("España");
	await button("Spain").click();
	await page.getByText("Edit stops (3)").click();
	for (const activity of ["Photo spot", "Local restaurant", "Scenic viewpoint"])
		await button(activity).click();
	await expect(button("Create my itinerary")).toBeDisabled();
	await button("Museum").click();
	await button("Create my itinerary").click();
	await expect(page.getByText("Your day in Spain")).toBeVisible();
	await expect(page.getByRole("heading", { name: "Museum" })).toBeVisible();
	await button("Mark visited").click();
	await expect(page.getByText("Adventure complete!")).toBeVisible();
});
