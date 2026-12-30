import { scrypt, randomBytes, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { z } from "zod";
import { briefSchema } from "../src/travel/brief.ts";
import { plan } from "../src/travel/plan.ts";
import { validateSave } from "../src/travel/adventure.ts";
import { interpret } from "../src/travel/ai.ts";
import { Problem, type Store, digest, token, utcDay } from "./store.ts";
import { sign, accept, state } from "./billing.ts";
const hash = promisify(scrypt);
const sessionMs = 7 * 86400000;
const auth = z.strictObject({
	name: z
		.string()
		.regex(/^[a-zA-Z0-9_-]{3,30}$/)
		.toLowerCase(),
	password: z.string().min(12).max(128),
});
const form = z.strictObject({
	name: z.string().trim().min(2).max(90),
	email: z.email().max(160),
	company: z.string().trim().min(2).max(100),
	type: z.enum(["Internal", "Agency", "Hiring manager", "Other"]),
	linkedin: z
		.string()
		.regex(/^(?:https:\/\/(?:www\.)?linkedin\.com\/in\/[\w%-]+\/?)?$/)
		.max(160),
	message: z.string().max(300),
	website: z.literal(""),
});
export function api(store: Store, settings: { ai: boolean; admin?: string }) {
	const db = store.db,
		fixtureSecret = token();
	let busy = false;
	const cache = new Map<
		string,
		{ expires: number; value: Awaited<ReturnType<typeof interpret>> }
	>();
	return async function handle(
		path: string,
		body: unknown,
		cookie: string,
		set: (cookie: string) => void,
	) {
		const now = Date.now(),
			date = utcDay(now);
		store.spend("minute:" + Math.floor(now / 60000), 120);
		const sid = digest(cookie);
		const session = db
			.prepare("SELECT * FROM sessions WHERE hash=? AND expires>?")
			.get(sid, now);
		let owner = String(session?.owner ?? token());
		const device = String(session?.device ?? token());
		function rotate(user: string) {
			const key = token();
			db.prepare("DELETE FROM sessions WHERE hash=? OR expires<=?").run(
				sid,
				now,
			);
			db.prepare("INSERT INTO sessions VALUES(?,?,?,?)").run(
				digest(key),
				user,
				device,
				now + sessionMs,
			);
			set(
				"hop=" +
					key +
					"; Path=/; Max-Age=604800; HttpOnly; SameSite=Strict; Secure",
			);
			owner = user;
		}
		if (!session) {
			if (path !== "session")
				throw new Problem(401, "Open a new session first.");
			rotate(owner);
		}
		const account = () =>
			db.prepare("SELECT name,admin FROM users WHERE id=?").get(owner);
		const info = () => ({
			name: account()?.name ?? null,
			admin: !!account()?.admin,
			space: digest(owner).slice(0, 24),
			premium: store.premium(owner, now),
			ai: settings.ai,
			credits:
				3 -
				Math.max(
					store.count("user:" + owner),
					store.count("visitor:" + device),
				),
		});
		if (path === "session") {
			db.prepare("DELETE FROM requests WHERE expires<=?").run(now);
			return info();
		}
		if (path === "register" || path === "login") {
			store.spend("auth:" + Math.floor(now / 60000), 10);
			const { name, password } = auth.parse(body);
			const user = db
				.prepare("SELECT id,password FROM users WHERE name=?")
				.get(name);
			const [salt, saved] = String(
				user?.password ?? randomBytes(16).toString("hex"),
			).split(":");
			const key = (await hash(password, salt, 64)) as Buffer;
			if (path === "register") {
				if (user) throw new Problem(409, "Choose another username.");
				const uid = token();
				db.prepare("INSERT INTO users VALUES(?,?,?,0)").run(
					uid,
					name,
					salt + ":" + key.toString("hex"),
				);
				rotate(uid);
			} else {
				if (!user || !timingSafeEqual(key, Buffer.from(saved, "hex")))
					throw new Problem(401, "Invalid credentials.");
				rotate(String(user.id));
			}
			return info();
		}
		if (path === "logout") {
			rotate(token());
			return info();
		}
		if (path === "delete") {
			store.atomic(() => {
				db.prepare(
					"DELETE FROM invites WHERE request IN (SELECT id FROM requests WHERE owner=?)",
				).run(owner);
				for (const table of [
					"saves",
					"sessions",
					"requests",
					"events",
					"receipts",
				])
					db.prepare("DELETE FROM " + table + " WHERE owner=?").run(owner);
				db.prepare("DELETE FROM users WHERE id=?").run(owner);
				db.prepare("DELETE FROM usage WHERE key=?").run("user:" + owner);
			});
			cache.clear();
			rotate(token());
			return info();
		}
		if (path === "extract") {
			if (!settings.ai || busy)
				throw new Problem(
					503,
					"Local AI is off or busy. Continue with the guide.",
				);
			const text = z.string().trim().min(5).max(500).parse(body),
				key = digest(owner + text);
			const cached = cache.get(key);
			if (cached && cached.expires > now) return cached.value;
			store.atomic(() => {
				store.spend("draft:" + device + date, 6);
				store.spend("model:" + date, 40);
			});
			busy = true;
			try {
				const value = await interpret(text);
				if (cache.size >= 8) cache.clear();
				cache.set(key, { value, expires: now + 300000 });
				return value;
			} catch {
				throw new Problem(
					503,
					"The local model did not return a valid brief. Review manually.",
				);
			} finally {
				busy = false;
			}
		}
		if (path === "generate") {
			const { brief, key, invite } = z
				.strictObject({
					brief: briefSchema,
					key: z.uuid(),
					invite: z.string().max(64).optional(),
				})
				.parse(body);
			const chapters = plan(brief);
			store.reserve(
				owner,
				device,
				key,
				digest(JSON.stringify(brief)),
				invite,
				now,
			);
			return { chapters, session: info() };
		}
		if (path === "request") {
			const data = form.parse(body);
			store.atomic(() => {
				store.spend("form:" + date, 10);
				store.spend("request:" + device + date, 2);
				db.prepare("INSERT INTO requests VALUES(?,?,?,'pending',?)").run(
					crypto.randomUUID(),
					owner,
					JSON.stringify(data),
					now + 14 * 86400000,
				);
			});
			return { queued: true };
		}
		if (!account()) throw new Problem(401, "Sign in first.");
		if (path === "list")
			return db
				.prepare(
					"SELECT data,version FROM saves WHERE owner=? ORDER BY rowid DESC",
				)
				.all(owner)
				.map((r) => ({ trip: JSON.parse(String(r.data)), version: r.version }));
		if (path === "save") {
			const payload = z
				.strictObject({
					trip: z.unknown(),
					version: z.number().int().min(0),
					space: z.string(),
				})
				.parse(body);
			if (payload.space !== info().space)
				throw new Problem(403, "Account changed.");
			const uid = z.object({ uid: z.uuid() }).parse(payload.trip).uid;
			return store.atomic(() => {
				const old = db
					.prepare("SELECT * FROM saves WHERE owner=? AND uid=?")
					.get(owner, uid);
				if ((old?.version ?? 0) !== payload.version)
					throw new Problem(409, "Save conflict.");
				if (
					!old &&
					Number(
						db.prepare("SELECT count(*) n FROM saves WHERE owner=?").get(owner)
							?.n,
					) >= 20
				)
					throw new Problem(409, "Library full.");
				const trip = validateSave(
					payload.trip,
					old ? JSON.parse(String(old.data)) : undefined,
				);
				const version = payload.version + 1;
				db.prepare("INSERT OR REPLACE INTO saves VALUES(?,?,?,?)").run(
					owner,
					uid,
					version,
					JSON.stringify(trip),
				);
				return { version };
			});
		}
		if (path === "simulate") {
			const status = state.parse(body);
			const raw = JSON.stringify({
				id: crypto.randomUUID(),
				owner,
				status,
				created: now,
				expires: status === "expired" ? now - 1 : now + 30 * 86400000,
				livemode: false,
			});
			const t = Math.floor(now / 1000);
			accept(
				store,
				raw,
				"t=" + t + ",v1=" + sign(raw, t, fixtureSecret),
				fixtureSecret,
				now,
			);
			return info();
		}
		if (path === "premium") {
			if (!store.premium(owner, now))
				throw new Problem(403, "Sandbox entitlement required.");
			return { preview: "Monthly pass · test entitlement active" };
		}
		if (path === "claim") {
			store.spend("claim:" + date, 5);
			if (
				!settings.admin ||
				settings.admin.length < 32 ||
				typeof body !== "string" ||
				!timingSafeEqual(
					Buffer.from(digest(body)),
					Buffer.from(digest(settings.admin)),
				)
			)
				throw new Problem(403, "Admin access denied.");
			db.prepare("UPDATE users SET admin=1 WHERE id=?").run(owner);
			rotate(owner);
			return info();
		}
		if (!account()?.admin) throw new Problem(403, "Admin access required.");
		if (path === "inbox")
			return db
				.prepare("SELECT id,status,data FROM requests WHERE expires>?")
				.all(now)
				.map((r) => ({ ...r, data: JSON.parse(String(r.data)) }));
		const request = z.uuid().parse(body);
		if (path === "approve" || path === "reject")
			return store.decide(request, path === "approve", now);
		if (path === "revoke") {
			db.prepare("UPDATE invites SET revoked=1 WHERE request=?").run(request);
			return {};
		}
		throw new Problem(404, "Unknown operation.");
	};
}
