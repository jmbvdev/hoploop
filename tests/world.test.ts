import test from "node:test";
import assert from "node:assert/strict";
import {
	countries,
	countryName,
	type WorldTrip,
	roles,
	routes,
	defaults,
	searchUrl,
} from "../src/domain/city/trip.ts";
import { parseTrip, reconcile } from "../src/domain/library.ts";

const trip: WorldTrip = {
	uid: crypto.randomUUID(),
	country: "JP",
	city: "Kyoto",
	role: "Hermit",
	name: "",
	stops: routes["Slow travel"].map((activity) => ({
		activity,
		place: "",
		note: "",
		done: false,
	})),
};
test("Each destination has a name in both languages and keeps its country code", () => {
	assert.equal(new Set(countries).size, 250);
	for (const code of countries) {
		for (const language of ["es", "en"])
			assert.notEqual(countryName(code, language), code);
		assert.deepEqual(parseTrip({ ...trip, country: code }), {
			...trip,
			country: code,
		});
	}
	assert.throws(() => parseTrip({ ...trip, country: "ZZ" }));
	assert.equal(
		new URL(searchUrl(trip, "Café & té", "es")).searchParams.get("query"),
		"Café & té, Kyoto, Japón",
	);
});
test("Four playable characters provide distinct defaults and all themes are valid", () => {
	assert.equal(roles.length, 4);
	assert.equal(new Set(roles.map((role) => defaults[role])).size, 4);
	for (const stops of Object.values(routes))
		parseTrip({
			...trip,
			stops: stops.map((activity) => ({ ...trip.stops[0], activity })),
		});
});
test("Offline visits combine without losing progress or silently overwriting notes", () => {
	const a = structuredClone(trip),
		b = structuredClone(trip);
	a.stops[0].done = true;
	b.stops[1].done = true;
	const merged = reconcile(a, b);
	assert.ok("stops" in merged && merged.stops[0].done && merged.stops[1].done);
	assert.throws(() => parseTrip(trip, a));
	assert.throws(() => parseTrip({ ...trip, stops: [] }));
	assert.throws(() =>
		parseTrip({ ...trip, stops: [trip.stops[0], trip.stops[0]] }),
	);
	a.stops[0].note = "hello";
	assert.throws(() => reconcile(a, b));
});

test("Trip journals persist ratings only for visited stops and preserve conflicting memories", () => {
	const saved = structuredClone(trip);
	saved.stops[0].rating = 4;
	assert.throws(() => parseTrip(saved));
	saved.stops[0].done = true;
	saved.journal = {
		reflection: "Spring trip",
		memories: [
			{
				uid: crypto.randomUUID(),
				date: "2026-03-02",
				title: "Cafe",
				note: "Tea",
				rating: 5,
			},
		],
	};
	assert.deepEqual(parseTrip(saved), saved);
	const other = structuredClone(saved);
	assert.ok(other.journal);
	other.journal.reflection = "A separate diary";
	assert.throws(() => reconcile(saved, other));
	for (const n of [0, 6, 1.5]) {
		saved.stops[0].rating = n;
		assert.throws(() => parseTrip(saved));
	}
});
