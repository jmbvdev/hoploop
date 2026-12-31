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
} from "../src/world/trip.ts";
import { parseTrip, reconcile } from "../src/travel/library.ts";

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
