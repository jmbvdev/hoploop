import test from "node:test";
import assert from "node:assert/strict";
import { decode } from "../src/domain/park-walk/suggestion.ts";
import { briefSchema, sample, ticket } from "../src/domain/park-walk/brief.ts";
import {
	plan,
	total,
	keys,
	sequence,
	open,
} from "../src/domain/park-walk/plan.ts";
test("civil dates and time windows survive DST", () => {
	const b = {
		...sample,
		start: "2027-03-27",
		end: "2027-03-28",
		arrival: 855,
		departure: 720,
	};
	const p = plan(b);
	assert.equal(p[1].date, b.end);
	assert.ok(p[0].stops.every((s) => s.start >= 855));
	assert.ok(p[1].stops.every((s) => s.end <= 720));
	assert.deepEqual(p, plan(b));
	assert.equal(keys(p).length, new Set(keys(p)).size);
});
test("closed, impossible, conflicting and unsupported requests fail", () => {
	for (const b of [
		{ start: "2027-01-18", end: "2027-01-18" },
		{ departure: 580 },
		{ avoid: ["heroes"] },
		{ walking: "Step-free" },
		{ budget: 0 },
		{ end: "2027-02-01" },
		{ start: "2027-02-30" },
	])
		assert.throws(() => plan({ ...sample, ...b } as typeof sample));
	assert.equal(open("zoom", "2027-01-01"), false);
	assert.equal(
		briefSchema.safeParse({ ...sample, city: "Paris" }).success,
		false,
	);
});
test("minor units, group ceiling and personal reserves", () => {
	const b = { ...sample, people: 2, party: "Friends" as const, budget: 2240 };
	assert.equal(ticket(4900, b), 2679);
	assert.throws(() => plan(b));
	assert.equal(total(plan({ ...b, perPerson: true })), 2679);
});
test("preview keeps locked windows and edits validate the full order", () => {
	const fixed = plan(sample),
		rain = plan(sample, { rain: true, fixed, protected: ["heroes"] });
	assert.deepEqual(rain[0].stops[0], fixed[0].stops[0]);
	assert.ok(keys(rain).length < keys(fixed).length);
	assert.deepEqual(plan(sample, { order: sequence(fixed) }), fixed);
	assert.throws(() => plan(sample, { order: [["zoom", "zoom"]] }));
	assert.throws(() => plan(sample, { closed: ["zoom"] }));
});
test("model output cannot set rewards or grant privileges", () => {
	for (const s of [
		"bad",
		"{}",
		'{"role":"admin"}',
		JSON.stringify({ ...sample, xp: 900 }),
	])
		assert.throws(() => decode(s));
});
