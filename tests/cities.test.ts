import test from "node:test";
import assert from "node:assert/strict";
import { cities } from "../src/domain/city/cities.ts";
import {
	planStops,
	itinerary,
	mapRoute,
	themes,
	type Day,
	capacity,
} from "../src/domain/city/itinerary.ts";
import { parseWorld, routes } from "../src/domain/city/trip.ts";
const base: Day = {
	theme: "A walk through history",
	hours: 6,
	days: 1,
	start: 10,
	budget: null,
	people: 2,
};
test("Whole group admission fits exactly or switches to an exterior", () => {
	for (const city of cities) {
		const price = city.ticket.price * 2;
		for (const budget of [0, price - 1, price, null]) {
			const day = { ...base, budget };
			const stops = planStops(city, day, []);
			const plan = itinerary(city, day, stops);
			const fits = budget === null || budget >= price;
			assert.equal(plan.tickets, fits ? price : 0);
			assert.equal(plan.excluded, !fits);
			assert.equal(
				plan.chapters[0].place,
				fits ? city.ticket.place[0] : city.places.museum[0],
			);
			assert.equal(
				plan.remaining,
				budget === null ? null : budget - plan.tickets,
			);
		}
	}
});
test("Time windows, multi-day coverage, unique visits and map ordering across all six cities", () => {
	for (const city of cities)
		for (const days of [1, 2, 4, 7])
			for (const theme of themes.filter((t) => t !== "Mix your own"))
				for (const hours of [3, 6, 9] as const) {
					const day = { ...base, days, theme, hours };
					const stops = planStops(city, day, []);
					parseWorld({
						day,
						stops,
						city: city.name,
						country: city.code,
						role: "Explorer",
						name: "",
						uid: crypto.randomUUID(),
					});
					const { chapters } = itinerary(city, day, stops);
					for (let d = 0; d < days; d++) {
						const group = chapters.filter((c) => c.dayIndex === d);
						assert.ok(group.length && group.length <= capacity(hours));
						assert.equal(group[0].time, "10:00");
						assert.equal(group[0].travel, null);
						assert.ok(
							group.every(
								(c) =>
									c.place &&
									c.point?.every(
										(x) => typeof x === "string" || Number.isFinite(x),
									),
							),
						);
						assert.ok(group[group.length - 1].end <= `${10 + hours}:00`);
						const url = mapRoute(city.name, group);
						if (group.length > 1) {
							assert.ok(url);
							const params = new URL(url).searchParams;
							assert.deepEqual(
								[
									params.get("origin"),
									...(params.get("waypoints")?.split("|") ?? []),
									params.get("destination"),
								],
								group.map((c) => `${c.place}, ${city.name}`),
							);
						}
					}
				}
});
test("Custom outdoor and manual plans do not claim unknown prices or distances", () => {
	const custom: Day = { ...base, theme: "Mix your own", budget: 0 };
	const stops = planStops(undefined, custom, routes["Food tour"]);
	const plan = itinerary(undefined, custom, stops);
	assert.equal(plan.chapters.length, 4);
	assert.ok(plan.chapters.every((c) => !c.travel && c.access === "unknown"));
	assert.equal(mapRoute("Berlin", plan.chapters), null);
	assert.ok(
		itinerary(cities[1], custom, stops).chapters.every(
			(c) => c.access === "outdoors",
		),
	);
});
test("Food interests group nearby market streets before crossing Paris", () => {
	const city = cities[3];
	const day: Day = { ...base, theme: "Food tour" };
	const { chapters } = itinerary(city, day, planStops(city, day, []));
	assert.equal(chapters[0].activity, "market");
	assert.equal(chapters[1].activity, "bakery");
	assert.ok(chapters.every((c) => (c.travel?.metres ?? 0) < 600));
});
import { readFileSync } from "node:fs";
import { communityGuide, type Listing } from "../src/domain/city/community.ts";

test("All community destinations produce real named stops and preserve unverified prices", () => {
	const listings: Listing[] = JSON.parse(
		readFileSync("public/destinations.json", "utf8"),
	).guides;
	assert.equal(new Set(listings.map(([name]) => name)).size, 500);
	for (const listing of listings) {
		const city = communityGuide(listing);
		const day: Day = { ...base, days: 2, theme: "City highlights", budget: 0 };
		const stops = planStops(city, day, []);
		const plan = itinerary(city, day, stops);
		assert.equal(new Set(stops.map((s) => s.dayIndex)).size, 2, city.name);
		parseWorld({
			day,
			stops,
			city: city.name,
			country: city.code,
			role: "Explorer",
			name: "",
			uid: crypto.randomUUID(),
		});
		assert.equal(plan.tickets, 0);
		assert.ok(
			plan.chapters.every(
				(c) =>
					c.place &&
					c.point &&
					c.access === "unknown" &&
					city.community?.[c.activity]?.page,
			),
		);
	}
});
test("An extra day of a food tour never adds a paid museum ticket", () => {
	for (const city of cities) {
		const day: Day = { ...base, theme: "Food tour", days: 2, budget: 90000 };
		assert.equal(itinerary(city, day, planStops(city, day, [])).tickets, 0);
	}
});

import {
	daySuggestions,
	walkingMinutes,
	photoUrl,
} from "../src/domain/city/sideTrips.ts";
test("Three days of distinct side quests and unscheduled picks in all illustrated cities", () => {
	for (const city of cities) {
		const day = { ...base, days: 3 };
		const { chapters } = itinerary(city, day, planStops(city, day, []));
		const used = new Set(chapters.map((c) => c.place));
		const seen = new Set<number>();
		for (let i = 0; i < 3; i++) {
			const { first, field, ideas } = daySuggestions(city, chapters, i);
			assert.ok(field);
			assert.ok(field.blog.startsWith("https://"));
			assert.equal(field.tips.length, 2);
			assert.ok(first.source.startsWith("https://"));
			assert.ok(walkingMinutes(first.points) > 0);
			seen.add(first.id);
			assert.ok(ideas.length >= 4, city.name);
			for (const { point } of ideas) {
				assert.ok(!used.has(point[0]));
				used.add(point[0]);
			}
		}
		assert.equal(seen.size, 3);
	}
	assert.equal(
		new URL(photoUrl("A & B", "C #1")).searchParams.get("q"),
		"C #1, A & B",
	);
});
