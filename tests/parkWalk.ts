import type { Page } from "@playwright/test";
import { create } from "../src/domain/park-walk/adventure.ts";
import { sample, type Brief } from "../src/domain/park-walk/brief.ts";
import { plan } from "../src/domain/park-walk/plan.ts";

export async function openSavedParkWalk(page: Page) {
	const brief: Brief = { ...sample, must: ["heroes"] };
	const trip = create(
		brief,
		plan(brief, { order: [["heroes", "hall", "roof", "zoom"]] }),
	);
	await page.waitForFunction(() => localStorage.getItem("hop.space") !== null);
	await page.evaluate((walk) => {
		const space = JSON.parse(localStorage.getItem("hop.space") ?? "null");
		localStorage.setItem(
			"hop.v1." + space,
			JSON.stringify([{ trip: walk, version: 0 }]),
		);
	}, trip);
	await page.reload();
	await page.getByRole("button", { name: "My trips" }).click();
	await page.getByRole("button", { name: /Budapest .*2027-01-15/ }).focus();
	await page.keyboard.press("Enter");
}

export async function planLocalParkWalk(page: Page) {
	await page.getByRole("button", { name: "New trip" }).click();
	await page.getByRole("button", { name: "Choose a destination" }).click();
	await page.getByRole("searchbox").fill("Budapest");
	await page.getByRole("button", { name: "Plan a walk in Budapest" }).click();
}
