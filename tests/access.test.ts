import test from "node:test";
import assert from "node:assert/strict";
import { api } from "../server/api.ts";
import { Store, token } from "../server/store.ts";
import { accept, sign } from "../server/billing.ts";
import { sample } from "../src/travel/brief.ts";
import {
	create,
	complete,
	awards,
	mergeOffline,
	revise,
	undo,
} from "../src/travel/adventure.ts";
function client(store: Store) {
	const handle = api(store, { ai: false });
	let sid = "";
	return (path: string, body: unknown = null) =>
		handle(path, body, sid, (s) => {
			sid = s.split(";")[0].slice(4);
		});
}
test("concurrent quota, retry deduplication and closed database", async () => {
	const store = new Store(":memory:"),
		call = client(store);
	await call("session");
	const requests = Array.from({ length: 6 }, () => ({
		brief: sample,
		key: crypto.randomUUID(),
	}));
	const results = await Promise.allSettled(
		requests.map((r) => call("generate", r)),
	);
	assert.equal(results.filter((r) => r.status === "fulfilled").length, 3);
	await call("generate", requests[0]);
	await assert.rejects(call("extract", "test input"));
	store.db.close();
	await assert.rejects(call("generate", requests[3]));
});
test("registered owners cannot read each other's data; compare-and-swap prevents overwrites", async () => {
	const store = new Store(":memory:"),
		call = client(store),
		other = client(store);
	await call("session");
	await other("session");
	await assert.rejects(call("list"));
	const user = (await call("register", {
		name: "tester",
		password: token(),
	})) as { space: string };
	await other("register", { name: "other", password: token() });
	const save = { trip: create(sample), version: 0, space: user.space };
	await call("save", save);
	await assert.rejects(call("save", save));
	assert.deepEqual(await other("list"), []);
	await assert.rejects(other("save", save));
	await assert.rejects(other("inbox"));
	await assert.rejects(other("premium"));
	await call("simulate", "active");
	await call("premium");
	await call("simulate", "canceled");
	await assert.rejects(call("premium"));
	await call("delete");
	await assert.rejects(call("list"));
});
test("expiring invitation is bounded, single-review and revocable", () => {
	const s = new Store(":memory:"),
		now = Date.now();
	s.db
		.prepare("INSERT INTO requests VALUES('r','u','{}','pending',?)")
		.run(now + 1);
	const { secret, expiry } = s.decide("r", true, now);
	assert.ok(secret && expiry);
	assert.throws(() => s.decide("r", true, now));
	const use = (time: number) =>
		s.reserve("u", "d", token(), "input", secret, time);
	assert.throws(() => use(expiry));
	use(now);
	s.db.exec("UPDATE invites SET revoked=1");
	assert.throws(() => use(now));
	s.db.exec("UPDATE invites SET revoked=0");
	use(now);
	assert.throws(() => use(now));
});
test("signed sandbox events reject forgery, duplicates, live events and expired access", () => {
	const s = new Store(":memory:"),
		secret = token(),
		now = Date.now(),
		t = Math.floor(now / 1000);
	const body = {
		owner: "u",
		id: crypto.randomUUID(),
		livemode: false,
		status: "active",
		created: now,
		expires: now + 1000,
	};
	const send = (b: unknown) => {
		const raw = JSON.stringify(b);
		return accept(
			s,
			raw,
			"t=" + t + ",v1=" + sign(raw, t, secret),
			secret,
			now,
		);
	};
	assert.throws(() => accept(s, "{}", "", secret, now));
	assert.throws(() => send({ ...body, livemode: true }));
	assert.ok(send(body));
	assert.ok(!send(body));
	assert.ok(s.premium("u", now));
	assert.ok(!s.premium("u", now + 1001));
	send({ ...body, id: crypto.randomUUID(), status: "payment_failed" });
	assert.ok(!s.premium("u", now));
});
test("completion union is idempotent and a conflicting route is never silently replaced", () => {
	const a = create(sample),
		b = complete(a, "heroes"),
		c = complete(a, "zoom");
	const merged = mergeOffline(b, c);
	assert.equal(awards(complete(merged, "heroes")).xp, 50);
	const next = revise(b, sample, { rain: true }, "Rain");
	assert.throws(() => mergeOffline(next, c));
	assert.deepEqual(undo(next), b);
});
