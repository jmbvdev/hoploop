import { openSavedParkWalk } from "./parkWalk.ts";
import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";

async function checkDialogPosition(page: Page) {
	const modal = page.getByRole("dialog");
	const screen = page.viewportSize();
	if (!screen) throw Error("Viewport required");
	await expect(modal).toBeVisible();
	await expect
		.poll(async () => {
			const box = await modal.boundingBox();
			if (!box) return false;
			const flushRight = Math.round(box.x + box.width) === screen.width;
			const flushBottom = Math.round(box.y + box.height) === screen.height;
			const fits =
				screen.width <= 760
					? box.x === 0 && box.y >= 53
					: box.y === 0 && box.x > 0 && box.width >= 560;
			return flushRight && flushBottom && fits;
		})
		.toBe(true);
	expect(
		await modal.evaluate((node) => node.scrollWidth <= node.clientWidth),
	).toBe(true);
}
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
		await expect(page.getByRole("button", { name: "Play sample" })).toHaveCount(
			0,
		);
		await click("My trips");
		await expect(page.getByRole("button", { name: "Play sample" })).toHaveCount(
			0,
		);
		await expect(page.getByRole("main")).not.toContainText(/Budapest/i);
		await openSavedParkWalk(page);
		await expect(page.getByText("Your adventure / Budapest")).toBeVisible();
		await click("Mark visited");
		await click("Close");
		await click("What if it rains?");
		await click("Apply revision");
		await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
		await context.setOffline(true);
		await page.reload();
		await click("My trips");
		await expect(page.getByText("Saved adventures")).toBeVisible();
		await page.getByRole("button", { name: "Settings and privacy" }).click();
		await checkDialogPosition(page);
		const illustration = page.getByRole("dialog").locator(".postcardSky img");
		await expect(illustration).toBeVisible();
		await expect
			.poll(() =>
				illustration.evaluate((img: HTMLImageElement) => img.naturalWidth),
			)
			.toBeGreaterThan(0);
		await page.screenshot({ path: "test-results/settings-" + width + ".png" });
		await page.getByText("Clear saved trips", { exact: true }).click();
		await click("Delete all demo data");
		await click("My trips");
		await expect(page.getByText("Saved adventures")).toHaveCount(0);
		expect(issues).toEqual([]);
	});

for (const width of [320, 390, 820, 1366])
	test(
		"City planning in Spanish at " + width,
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
			await expect(page.getByRole("searchbox")).toBeVisible();
			await expect(page.locator(".browse")).toBeVisible();
			await expect(page.locator(".pathSteps [aria-current]")).toHaveCSS(
				"background-color",
				"rgb(8, 101, 82)",
			);
			await layout();
			await page.screenshot({
				path: "test-results/cities-" + width + ".png",
				fullPage: true,
			});
			await page.getByRole("searchbox").fill("Kyoto");
			await page.getByRole("button", { name: /Kioto.*Japón/ }).click();
			await click("Planear mi viaje");
			await click("Ruta gastronómica");
			await page.getByLabel("Nombre del personaje").fill("Luna");
			await layout();
			await click("Continuar");
			await click("2");
			await layout();
			await page.screenshot({
				path: "test-results/time-" + width + ".png",
				fullPage: true,
			});
			await click("Continuar");
			await page.getByLabel(/Presupuesto total/).fill("3600");
			await layout();
			await click("Crear mi itinerario");
			await expect(
				page.getByRole("heading", { name: "Tu itinerario" }),
			).toBeVisible();
			await expect(
				page.getByRole("link", { name: /Abrir ruta a pie/ }),
			).toHaveAttribute("href", /Kyoto/);
			await click("Día 2");
			await click("Día 1");
			await expect(page.getByText("Inside Kyoto")).toBeVisible();
			await expect(
				page.locator(".dayMap").getByRole("link", { name: /Abrir ruta a pie/ }),
			).toHaveAttribute("href", /travelmode=walking/);
			await expect(page.locator("#chapter .photos")).toHaveAttribute(
				"href",
				/udm=2.*Kyoto/,
			);
			await page.locator(".bonusJump").click();
			await page
				.locator(".dayMap")
				.screenshot({ path: "test-results/map-" + width + ".png" });
			await page.locator(".selectTrail .picker").click();
			await expect(page.getByRole("option")).toHaveCount(3);
			await page.keyboard.press("Escape");
			await page
				.locator(".daily")
				.screenshot({ path: "test-results/tip-" + width + ".png" });
			await expect(page.locator(".reading a").first()).toHaveAttribute(
				"href",
				/kyoto-three-day-itinerary/,
			);
			await page.locator(".extraList summary").click();
			expect(
				await page.locator(".extraList li").count(),
			).toBeGreaterThanOrEqual(5);
			await layout();
			await page.locator(".extraList summary").click();
			await page.locator(".findTreasure").click();
			const chest = page.getByRole("dialog");
			await checkDialogPosition(page);
			await expect(
				chest.getByRole("link", { name: /Ver fuente/ }),
			).toHaveAttribute("href", /^https:/);
			await layout();
			await page.screenshot({
				path: "test-results/chest-" + width + ".png",
				animations: "disabled",
			});
			await page.keyboard.press("Escape");
			await expect(chest).toBeHidden();
			await expect(page.locator(".findTreasure")).toBeFocused();
			await expect(page.getByText("Volver a abrir")).toBeVisible();
			await expect(
				page.locator(".scheduleStops button").first(),
			).not.toContainText("✓");

			await page.getByLabel("Nota privada").fill("Fideos");
			await layout();
			await page.screenshot({
				path: "test-results/trip-" + width + ".png",
				fullPage: true,
			});
			await click("Marcar visita");
			await click("Diario de viaje");
			await expect(page.getByLabel("Nota privada")).toHaveValue("Fideos");
			await click("5 de 5");
			const prompts = page.getByRole("list", { name: "Ideas para tu diario" });
			await expect(prompts.locator(".chapterArt")).toHaveCount(3);
			await expect(prompts).toContainText("¿Qué volverías a pedir?");
			await page.locator(".journalCover textarea").fill("Nishiki");
			await page.getByRole("button", { name: /Añadir recuerdo/ }).click();
			await page.getByLabel("Lugar o experiencia").fill("Café del patio");
			await page.getByLabel("Nota privada").last().fill("Té");
			await page.getByRole("button", { name: "3 de 5" }).last().click();
			await expect(page.getByText("★ 4/5")).toBeVisible();
			await layout();
			await page.screenshot({
				path: "test-results/journal-" + width + ".png",
				fullPage: true,
			});
			await click("English");
			await page.getByRole("button", { name: /Back to itinerary/ }).click();
			await expect(
				page.getByRole("heading", { name: "Your itinerary" }),
			).toBeVisible();
			await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
			await context.setOffline(true);
			await page.reload();
			await click("My trips");
			await click("Travel journal");
			await expect(page.getByLabel("Place or experience")).toHaveValue(
				"Café del patio",
			);
			await expect(page.getByText("★ 4/5")).toBeVisible();
			await expect(page.locator(".journalCover textarea")).toHaveValue(
				"Nishiki",
			);
			await expect(
				page.getByRole("list", { name: "Ideas for your journal" }),
			).toContainText("What did you find by chance?");
			const download = page.waitForEvent("download");
			await click("Download journal PDF");
			const pdf = await download;
			expect(pdf.suggestedFilename()).toBe("Hoploop-Kyoto.pdf");
			await pdf.saveAs("test-results/journal-" + width + ".pdf");
			const bytes = await readFile(await pdf.path());
			expect(bytes.subarray(0, 5).toString()).toBe("%PDF-");
			if (width === 320) {
				await click("Español");
				await page
					.locator(".journalCover textarea")
					.fill(
						"Viaje por Japón 京都 🌸\n" +
							"Recuerdos ".repeat(188) +
							"Fin de la historia",
					);
				const long = page.waitForEvent("download");
				await click("Descargar diario en PDF");
				await (await long).saveAs("test-results/long.pdf");
				await click("English");
			}
			await click("Remove memory");
			await click("Cancel");
			await click("Remove memory");
			await click("Delete permanently");
			await expect(page.getByText("★ 5/5")).toBeVisible();
			await click("Clear rating");
			await expect(page.getByText("★ 5/5")).toHaveCount(0);
			await page.getByRole("button", { name: /Back to itinerary/ }).click();
			await page.locator(".scheduleStops button").first().click();
			await expect(page.getByLabel("Private note")).toHaveValue("Fideos");
			await expect(page.getByText("Reopen chest")).toBeVisible();
			await click("Español");
			await page.reload();
			await expect(
				page.getByRole("button", { name: "Probar ejemplo" }),
			).toHaveCount(0);
			await click("Mis viajes");
			await expect(
				page.getByRole("button", { name: "Probar ejemplo" }),
			).toHaveCount(0);
			await page.locator(".saved").click();
			await expect(
				page.getByRole("heading", { name: "Tu itinerario" }),
			).toBeVisible();
			await page.locator(".scheduleStops button").first().click();
			await expect(page.getByLabel("Nota privada")).toHaveValue("Fideos");
			await layout();
			expect(requests).toEqual([]);
		},
	);

test("A traveler can plan an unlisted town by choosing activities", async ({
	page,
}) => {
	await page.goto("/");
	const button = (name: string) =>
		page.getByRole("button", { name, exact: true });
	await button("Custom").click();
	await button("Choose a destination").click();
	await page.getByRole("searchbox").fill("Little Fictional Bay");
	await button("Plan my trip").click();
	for (const activity of ["Photo spot", "Local restaurant", "Scenic viewpoint"])
		await button(activity).click();
	await expect(button("Continue")).toBeDisabled();
	await button("Museum").click();
	await button("Continue").click();
	await button("Continue").click();
	await button("Create my itinerary").click();
	await expect(page.getByText("Little Fictional Bay")).toBeVisible();
	await expect(page.getByRole("heading", { name: "Museum" })).toBeVisible();
	await button("Mark visited").click();
	await expect(page.getByText("Adventure complete!")).toBeVisible();
});

test("Community route by keyboard, sources and offline restoration", async ({
	page,
	context,
}) => {
	const issues: string[] = [];
	page.on("pageerror", (error) => issues.push(error.message));
	page.on("console", (m) => {
		if (["error", "warning"].includes(m.type())) issues.push(m.text());
	});
	page.on("requestfailed", (r) => issues.push(r.url()));
	await page.setViewportSize({ width: 375, height: 812 });
	await page.goto("/");
	const button = (name: string) =>
		page.getByRole("button", { name, exact: true });
	await button("Choose a destination").focus();
	await page.keyboard.press("Enter");
	const search = page.getByRole("searchbox");
	await search.fill("Londres");
	await expect(
		page.getByRole("button", { name: /^London/ }).first(),
	).toBeVisible();
	await search.press("Enter");
	await button("Food tour").focus();
	await page.keyboard.press("Space");
	await button("Continue").click();
	await button("3").click();
	await button("Continue").click();
	await page.getByLabel("Total group budget").fill("45");
	await button("Create my itinerary").click();
	await button("Day 3").click();
	await expect(
		page.getByRole("link", { name: /Wikivoyage/ }).first(),
	).toHaveAttribute("href", /^https:\/\/en.wikivoyage.org/);
	await page.locator(".scheduleStops button").last().click();
	await expect(page.locator("#chapter")).toBeFocused();
	await expect(
		page.getByText("Check prices, opening times and booking."),
	).toBeVisible();
	await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
	await context.setOffline(true);
	await page.reload();
	await button("My trips").click();
	await page.getByText("London", { exact: false }).first().click();
	await expect(button("Day 3")).toBeVisible();
	await expect(page.locator(".scheduleStops button").first()).toContainText(
		"Price unconfirmed",
	);
	expect(issues).toEqual([]);
});
for (const width of [360, 1280])
	test(
		"Group ticket budget and chapter access at " + width,
		async ({ page }) => {
			await page.setViewportSize({ width, height: 800 });
			await page.goto("/");
			const click = (name: string) =>
				page.getByRole("button", { name, exact: true }).click();
			await click("Choose a destination");
			await click("Plan my trip");
			await click("A walk through history");
			await click("Continue");
			await click("Continue");
			await page.getByRole("combobox", { name: "Travelers" }).click();
			await page.getByRole("option", { name: "2", exact: true }).click();
			const field = page.getByLabel("Total group budget");
			await field.fill("29");
			await expect(page.getByText(/Above budget/)).toBeVisible();
			await field.fill("30");
			await expect(page.getByText(/standard adult/)).toBeVisible();
			await page.screenshot({
				path: "test-results/budget-" + width + ".png",
				fullPage: true,
			});
			await click("Create my itinerary");
			await expect(
				page.getByRole("link", { name: /Official tickets/ }),
			).toHaveAttribute("href", /museodelprado/);
			await expect(
				page.getByRole("link", { name: "Un buen día en Madrid", exact: true }),
			).toBeVisible();
			await page.locator(".scheduleStops button").last().click();
			await expect(page.getByText("0/4 visited · 0 XP")).toBeVisible();
			expect(
				await page.evaluate(() => document.documentElement.scrollWidth),
			).toBeLessThanOrEqual(width);
		},
	);

test.describe("Touch controls and offline screens", () => {
	test.use({
		hasTouch: true,
		viewport: { width: 320, height: 680 },
		reducedMotion: "reduce",
	});
	test("the traveler picker stays above the mobile keyboard", async ({
		page,
	}) => {
		await page.goto("/");
		const tap = async (name: string) =>
			page.getByRole("button", { name, exact: true }).tap();
		await tap("Choose a destination");
		await expect(page.getByRole("searchbox")).toHaveAttribute(
			"enterkeyhint",
			"go",
		);
		await tap("Plan my trip");
		await tap("Continue");
		await tap("Continue");
		const picker = page.getByRole("combobox", { name: "Travelers" });
		await picker.evaluate((el) => el.scrollIntoView({ block: "center" }));
		await picker.tap();
		const list = page.getByRole("listbox");
		await expect(list).toBeVisible();
		// Emulate the visual viewport shrinking while the layout viewport stays fixed.
		const visibleHeight = await picker.evaluate((el) => {
			const viewport = window.visualViewport;
			if (!viewport) throw Error("Visual viewport required");
			const height = el.getBoundingClientRect().bottom + 80;
			Object.defineProperty(viewport, "height", {
				configurable: true,
				value: height,
			});
			viewport.dispatchEvent(new Event("resize"));
			return height;
		});
		const box = await list.boundingBox();
		if (!box) throw Error("Missing traveler list");
		expect(box.y).toBeGreaterThanOrEqual(0);
		expect(box.y + box.height).toBeLessThanOrEqual(visibleHeight);
		await page.getByRole("option", { name: "2", exact: true }).tap();
		await expect(picker).toBeFocused();
		await expect(page.getByLabel("Total group budget")).toHaveAttribute(
			"inputmode",
			"numeric",
		);
	});
	test("First offline visit to the planner, map, chest and diary", async ({
		page,
		context,
	}) => {
		const tap = async (name: string) =>
			page.getByRole("button", { name, exact: true }).tap();
		const checkSize = async (selector: string) => {
			const bounds = await page
				.locator(selector)
				.evaluateAll((nodes) =>
					nodes
						.map((el) => el.getBoundingClientRect())
						.map(({ width, height }) => [width, height]),
				);
			expect(bounds.length).toBeGreaterThan(0);
			for (const [w, h] of bounds)
				expect(Math.min(w, h)).toBeGreaterThanOrEqual(43.9);
		};
		const failures: string[] = [];
		page.on("pageerror", (e) => failures.push(e.message));
		page.on("console", (m) => {
			if (m.type() === "error") failures.push(m.text());
		});
		await page.goto("/");
		await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
		await context.setOffline(true);
		await page.reload();
		await tap("Hermit");
		await expect(page.locator(".pointer")).toHaveCSS("animation-name", "none");
		await tap("Choose a destination");
		await tap("Plan my trip");
		await tap("Continue");
		await checkSize(".days button");
		await tap("7");
		await tap("Continue");
		await tap("Create my itinerary");
		await expect(page.locator(".dayPicker button")).toHaveCount(7);
		await tap("Day 7");
		await expect(page.locator(".dayPicker button").last()).toHaveAttribute(
			"aria-pressed",
			"true",
		);
		await tap("Day 1");
		await tap("Streets");
		await expect(page.locator(".routeMap")).toContainText(
			"Street map unavailable",
		);
		await tap("Adventure");
		await checkSize(".routeMap button");
		await page.locator(".routeMap button").last().tap();
		await expect(page.locator(".scheduleStops button").last()).toHaveAttribute(
			"aria-pressed",
			"true",
		);
		await tap("Mark visited");
		await expect(page.getByRole("progressbar")).toHaveAttribute("value", "1");
		await page.locator(".findTreasure").tap();
		await expect(page.locator(".treasure .lid")).toHaveCSS(
			"animation-name",
			"none",
		);
		await expect(page.getByRole("dialog")).toHaveCSS("animation-name", "none");
		await page.touchscreen.tap(3, 3);
		await expect(page.getByRole("dialog")).toBeHidden();
		await page.locator(".findTreasure").tap();
		await tap("Back to the map");
		await tap("Travel journal");
		await tap("4 out of 5");
		await checkSize(".scores button");
		expect(
			await page.evaluate(() => document.documentElement.scrollWidth),
		).toBeLessThanOrEqual(320);
		expect(failures).toEqual([]);
	});
});

for (const width of [320, 1366])
	test(
		"About, custom controls and free navigation at " + width,
		async ({ page }) => {
			await page.setViewportSize({ width, height: 720 });
			await page.goto("/");
			const click = (name: string) =>
				page.getByRole("button", { name, exact: true }).click();
			await click("About Hoploop");
			const modal = page.getByRole("dialog");
			await modal.getByRole("heading").click();
			await checkDialogPosition(page);
			await expect(
				modal.getByRole("link", { name: "LinkedIn" }),
			).toHaveAttribute("href", "https://www.linkedin.com/in/jmbv-dev");
			await expect(modal.getByRole("link", { name: "GitHub" })).toHaveAttribute(
				"href",
				"https://github.com/jmbvdev",
			);
			await expect(modal.locator("a[href^='mailto:']")).toHaveAttribute(
				"href",
				"mailto:jmbv.dev@gmail.com",
			);
			await expect(page.locator("a[href^='tel:']")).toHaveCount(0);
			await page.screenshot({ path: "test-results/about-" + width + ".png" });
			await page.mouse.click(2, 2);
			await expect(modal).toBeHidden();
			await expect(
				page.getByRole("button", { name: "About Hoploop" }),
			).toBeFocused();
			await click("Español");
			await click("Sobre Hoploop");
			await expect(modal).toContainText("Creé Hoploop");
			await checkDialogPosition(page);
			await page.keyboard.press("Escape");
			await click("English");
			await click("Choose a destination");
			await click("Budget");
			await page.getByLabel(/Total group budget/).fill("90");
			const picker = page.getByRole("combobox", { name: "Travelers" });
			await picker.click();
			await page.keyboard.press("ArrowDown");
			await page.screenshot({ path: "test-results/picker-" + width + ".png" });
			await page.keyboard.press("Enter");
			await click("Time");
			await click("2");
			await click("Interests");
			await click("Photo walk");
			await click("City");
			await page.getByRole("button", { name: /Paris.*France/ }).click();
			await click("Budget");
			await expect(picker).toHaveText("2");
			await expect(page.getByLabel(/Total group budget/)).toHaveValue("90");
			await expect(page.locator(".question")).toContainText("Photo walk");
			await expect(page.locator(".question")).toContainText("2 days");
			await click("Back");
			await expect(
				page.getByRole("combobox", { name: "Start each day at" }),
			).toBeVisible();
		},
	);

test("Street tile failure keeps the illustrated path usable", async ({
	page,
}) => {
	await page.route("https://tile.openstreetmap.org/**", (route) =>
		route.abort(),
	);
	await page.goto("/");
	const click = (name: string) =>
		page.getByRole("button", { name, exact: true }).click();
	await click("Choose a destination");
	await click("Budget");
	await click("Create my itinerary");
	await click("Streets");
	await expect(page.locator(".routeMap")).toContainText(
		"Street map unavailable",
	);
	await page.locator(".routeMap button").last().click();
	await expect(page.locator(".scheduleStops button").last()).toHaveAttribute(
		"aria-pressed",
		"true",
	);
	await expect(page.locator(".dayMap .openRoute")).toHaveAttribute(
		"href",
		/travelmode=walking/,
	);
});

test("An open sheet adapts across the tablet breakpoint", async ({ page }) => {
	await page.setViewportSize({ width: 760, height: 644 });
	await page.goto("/");
	await page.getByRole("button", { name: "About Hoploop" }).click();
	const modal = page.getByRole("dialog");
	await checkDialogPosition(page);
	await page.setViewportSize({ width: 761, height: 644 });
	await checkDialogPosition(page);
	await page.setViewportSize({ width: 600, height: 420 });
	await checkDialogPosition(page);
	await modal.getByRole("button", { name: "Close" }).click();
	await expect(modal).toBeHidden();
});

test("The home footer fits alongside the travelers on common screen sizes", async ({
	page,
}) => {
	await page.goto("/");
	await page.getByRole("button", { name: "Español" }).click();
	await page.evaluate(() => document.fonts.ready);
	for (const [width, height] of [
		[320, 660],
		[375, 667],
		[390, 800],
		[412, 915],
		[600, 820],
		[820, 800],
		[1024, 720],
		[1280, 720],
		[1366, 768],
		[1440, 900],
	]) {
		await page.setViewportSize({ width, height });
		const overflow = await page.evaluate(
			() => document.documentElement.scrollHeight - window.innerHeight,
		);
		expect(overflow, width + "x" + height).toBeLessThanOrEqual(1);
		await expect(page.getByRole("contentinfo")).toBeInViewport({ ratio: 0.99 });
	}
});

test("only the chosen traveler bobs and reduced motion stops the animation", async ({
	page,
}) => {
	await page.emulateMedia({ reducedMotion: "no-preference" });
	await page.goto("/");
	const explorer = page.getByRole("button", { name: "Explorer", exact: true });
	const hermit = page.getByRole("button", { name: "Hermit", exact: true });
	await expect(explorer.locator("img")).toHaveCSS(
		"animation-name",
		"traveler-idle",
	);
	await hermit.press("Space");
	await expect(explorer.locator("img")).toHaveCSS("animation-name", "none");
	await expect(hermit.locator("img")).toHaveCSS(
		"animation-name",
		"traveler-idle",
	);
	const rise = await hermit.locator("img").evaluate((image) => {
		const [animation] = image.getAnimations();
		animation.pause();
		animation.currentTime = 0;
		const start = image.getBoundingClientRect().top;
		animation.currentTime = Number(animation.effect?.getTiming().duration) / 2;
		return start - image.getBoundingClientRect().top;
	});
	expect(rise).toBeGreaterThan(0);
	expect(rise).toBeLessThanOrEqual(7);
	await page.emulateMedia({ reducedMotion: "reduce" });
	await expect(hermit.locator("img")).toHaveCSS("animation-name", "none");
});

test("Budapest uses the city planner without a separate demo walk", async ({
	page,
}) => {
	await page.goto("/");
	await page.getByRole("button", { name: "Español" }).click();
	await page.getByRole("button", { name: "Mis viajes" }).click();
	await expect(page.getByRole("main")).not.toContainText(/Budapest/i);
	await page.getByRole("button", { name: "Nuevo viaje" }).click();
	await page.getByRole("button", { name: "Elegir destino" }).click();
	await page.getByRole("searchbox").fill("Budapest");
	await page.getByRole("button", { name: /Budapest.*Hungría/ }).click();
	await expect(
		page.getByRole("button", { name: "Planear un paseo por Budapest" }),
	).toHaveCount(0);
	await page.getByRole("button", { name: "Planear mi viaje" }).click();
	await page.getByRole("button", { name: "Continuar" }).click();
	await page.getByRole("button", { name: "Continuar" }).click();
	await page.getByRole("button", { name: "Crear mi itinerario" }).click();
	await expect(
		page.getByRole("heading", { name: "Tu itinerario" }),
	).toBeVisible();
	await page.getByRole("button", { name: "Mis viajes" }).click();
	await expect(page.locator(".saved")).toContainText("Budapest");
	await expect(
		page.getByRole("button", { name: "Planear un paseo por Budapest" }),
	).toHaveCount(0);
});

for (const width of [390, 1280])
	test(`Arrow keys follow the traveler layout at ${width}`, async ({
		page,
	}) => {
		await page.setViewportSize({ width, height: 800 });
		await page.goto("/");
		const traveler = (name: string) =>
			page.getByRole("button", { name, exact: true });
		async function move(key: string, name: string) {
			await page.keyboard.press(key);
			await expect(traveler(name)).toBeFocused();
			await expect(traveler(name)).toHaveAttribute("aria-pressed", "true");
			await expect(page.locator('.party [aria-pressed="true"]')).toHaveCount(1);
		}
		await expect(traveler("Explorer")).toBeVisible();
		await move("ArrowRight", "Crafter");
		await expect(traveler("Crafter")).toHaveCSS("outline-style", "none");
		await expect(traveler("Crafter").locator(".name")).toHaveCSS(
			"text-decoration-line",
			"none",
		);
		await page.keyboard.press("Tab");
		await expect(traveler("Hermit")).toBeFocused();
		await expect(traveler("Hermit").locator(".name")).toHaveCSS(
			"background-color",
			"rgb(23, 41, 68)",
		);
		await expect(traveler("Crafter")).toHaveAttribute("aria-pressed", "true");
		await page.keyboard.press("Shift+Tab");
		await move("ArrowDown", width === 390 ? "Custom" : "Hermit");
		await move("ArrowUp", "Crafter");
		await move("Home", "Explorer");
		await move("ArrowLeft", "Custom");
		await move("ArrowRight", "Explorer");
		await move("End", "Custom");
		await page.keyboard.press("Tab");
		await expect(traveler("Choose a destination")).toBeFocused();
		await page.keyboard.press("ArrowRight");
		await expect(traveler("Custom")).toHaveAttribute("aria-pressed", "true");
		await traveler("About Hoploop").click();
		await page.keyboard.press("ArrowLeft");
		await expect(page.getByRole("dialog")).toBeVisible();
		await page.keyboard.press("Escape");
		await expect(traveler("Custom")).toHaveAttribute("aria-pressed", "true");
		await traveler("Hermit").press("Space");
		await expect(traveler("Hermit")).toHaveAttribute("aria-pressed", "true");
		await move("ArrowLeft", "Crafter");
		await page.keyboard.press("Enter");
		await expect(page.getByRole("searchbox")).toBeVisible();
		await expect(page.locator(".speaker strong")).toHaveText("Crafter");
	});

test("Enter confirms the initial or tab-focused traveler without a click", async ({
	page,
}) => {
	await page.goto("/");
	const explorer = page.getByRole("button", { name: "Explorer", exact: true });
	await expect(explorer).toBeVisible();
	await page.keyboard.press("Enter");
	await expect(page.locator(".speaker strong")).toHaveText("Explorer");
	await page.reload();
	await expect(explorer).toBeVisible();
	await page.keyboard.press("ArrowRight");
	await expect(page.getByRole("button", { name: "Crafter" })).toBeFocused();
	await page.keyboard.press("Tab");
	await expect(page.getByRole("button", { name: "Hermit" })).toBeFocused();
	await page.keyboard.press("Enter");
	await expect(page.locator(".speaker strong")).toHaveText("Hermit");
});

test.describe("Loading feedback", () => {
	test.use({ serviceWorkers: "block" });
	test("the trail follows real loading time and respects reduced motion", async ({
		page,
	}) => {
		let resume!: () => void;
		const ready = new Promise<void>((resolve) => {
			resume = resolve;
		});
		await page.route("**/assets/Destination-*.js", async (route) => {
			await ready;
			await route.continue();
		});
		await page.goto("/");
		const loader = page.locator(".loadingTrail");
		try {
			await page.getByRole("button", { name: "Choose a destination" }).click();
			await expect(loader).toHaveText("Loading…");
			await expect(loader.locator("image")).toHaveCSS(
				"animation-name",
				"trail-hop",
			);
			await page.emulateMedia({ reducedMotion: "reduce" });
			await expect(loader.locator("image")).toHaveCSS("animation-name", "none");
			await loader.screenshot({ path: "test-results/loading-trail.png" });
		} finally {
			resume();
		}
		await expect(
			page.getByRole("heading", { name: "Where are we going?" }),
		).toBeVisible();
		await expect(loader).toHaveCount(0);
	});
});
