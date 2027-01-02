import test from "node:test";
import assert from "node:assert/strict";
import { hints } from "../src/features/park-walk/setup/hints.ts";
test("no-model hints keep missing constraints explicit", () => {
	const a = hints("Budapest four days, €250, food and photos");
	assert.equal(a.people, null);
	assert.equal(a.budget, 250);
	assert.equal(a.start, null);
	assert.equal(a.end, null);
	const b = hints(
		"Somos 2 en Budapest 2027-01-15 a 2027-01-16, 24000 HUF para museos",
	);
	assert.equal(b.people, 2);
	assert.equal(b.currency, "HUF");
	assert.equal(b.end, "2027-01-16");
	assert.deepEqual(b.interests, ["Culture Seeker"]);
});
