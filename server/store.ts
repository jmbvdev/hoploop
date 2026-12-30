import { DatabaseSync } from "node:sqlite";
import { randomBytes, createHash } from "node:crypto";
export const token = () => randomBytes(32).toString("base64url");
export const digest = (value: string) =>
	createHash("sha256").update(value).digest("hex");
export class Problem extends Error {
	status: number;
	constructor(status: number, message: string) {
		super(message);
		this.status = status;
	}
}
export const utcDay = (now: number) => new Date(now).toISOString().slice(0, 10);
export class Store {
	db: DatabaseSync;
	constructor(path: string) {
		this.db = new DatabaseSync(path);
		this.db.exec(`PRAGMA busy_timeout=2000;
 CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY, name TEXT UNIQUE, password TEXT, admin INTEGER DEFAULT 0);
 CREATE TABLE IF NOT EXISTS sessions(hash TEXT PRIMARY KEY, owner TEXT, device TEXT, expires INTEGER);
 CREATE TABLE IF NOT EXISTS saves(owner TEXT, uid TEXT, version INTEGER, data TEXT, PRIMARY KEY(owner,uid));
 CREATE TABLE IF NOT EXISTS usage(key TEXT PRIMARY KEY, n INTEGER);
 CREATE TABLE IF NOT EXISTS requests(id TEXT PRIMARY KEY,owner TEXT,data TEXT,status TEXT,expires INTEGER);
 CREATE TABLE IF NOT EXISTS invites(hash TEXT PRIMARY KEY, request TEXT, expires INTEGER, uses INTEGER, revoked INTEGER);
 CREATE TABLE IF NOT EXISTS receipts(owner TEXT, key TEXT, input TEXT, PRIMARY KEY(owner,key));
 CREATE TABLE IF NOT EXISTS events(id TEXT PRIMARY KEY,owner TEXT,status TEXT,created INTEGER,expires INTEGER);`);
	}
	atomic<T>(fn: () => T) {
		this.db.exec("BEGIN IMMEDIATE");
		try {
			const result = fn();
			this.db.exec("COMMIT");
			return result;
		} catch (e) {
			this.db.exec("ROLLBACK");
			throw e;
		}
	}
	count(key: string) {
		return Number(
			this.db.prepare("SELECT n FROM usage WHERE key=?").get(key)?.n ?? 0,
		);
	}
	spend(key: string, max: number) {
		const result = this.db
			.prepare(
				"INSERT INTO usage VALUES(?,1) ON CONFLICT(key) DO UPDATE SET n=n+1 WHERE n<?",
			)
			.run(key, max);
		if (!result.changes)
			throw new Problem(
				429,
				"Limit reached. The sample and manual editor still work.",
			);
	}
	decide(id: string, approve: boolean, now: number) {
		return this.atomic(() => {
			const expiry = now + 48 * 3600000;
			if (
				!this.db
					.prepare(
						"UPDATE requests SET status=? WHERE id=? AND status='pending' AND expires>?",
					)
					.run(approve ? "approved" : "rejected", id, now).changes
			)
				throw new Problem(409, "Already reviewed or expired.");
			if (!approve) return {};
			const secret = token();
			this.db
				.prepare("INSERT INTO invites VALUES(?,?,?,2,0)")
				.run(digest(secret), id, expiry);
			return { secret, expiry };
		});
	}
	reserve(
		owner: string,
		device: string,
		key: string,
		input: string,
		invite: string | undefined,
		now: number,
	) {
		return this.atomic(() => {
			const prior = this.db
				.prepare("SELECT input FROM receipts WHERE owner=? AND key=?")
				.get(owner, key);
			if (prior) {
				if (prior.input !== input)
					throw new Problem(409, "Request key already used.");
				return false;
			}
			if (invite) {
				if (
					!this.db
						.prepare(
							"UPDATE invites SET uses=uses-1 WHERE hash=? AND expires>? AND uses>0 AND revoked=0",
						)
						.run(digest(invite), now).changes
				)
					throw new Problem(403, "Invitation invalid, spent or expired.");
			} else {
				this.spend(`visitor:${device}`, 3);
				this.spend(`user:${owner}`, 3);
			}
			this.spend(
				(invite ? "invited:" : "public:") + utcDay(now),
				invite ? 10 : 30,
			);
			this.db
				.prepare("INSERT INTO receipts VALUES(?,?,?)")
				.run(owner, key, input);
			return true;
		});
	}
	premium(owner: string, now: number) {
		const event = this.db
			.prepare(
				"SELECT * FROM events WHERE owner=? ORDER BY created DESC,rowid DESC LIMIT 1",
			)
			.get(owner);
		return !!event && event.status === "active" && Number(event.expires) > now;
	}
}
