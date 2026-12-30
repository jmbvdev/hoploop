import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { Problem, type Store } from "./store.ts";
export const state = z.enum([
	"active",
	"canceled",
	"payment_failed",
	"expired",
]);
export function sign(raw: string, t: number, secret: string) {
	return createHmac("sha256", secret)
		.update(t + "." + raw)
		.digest("hex");
}
// Local signed fixtures only. No Stripe keys, Checkout session or card data.
export function accept(
	store: Store,
	raw: string,
	header: string,
	secret: string,
	now: number,
) {
	const parts = Object.fromEntries(header.split(",").map((p) => p.split("=")));
	const t = Number(parts.t);
	if (
		!secret ||
		!Number.isSafeInteger(t) ||
		Math.abs(now / 1000 - t) > 300 ||
		!/^[a-f0-9]{64}$/.test(parts.v1 ?? "") ||
		!timingSafeEqual(
			Buffer.from(parts.v1, "hex"),
			Buffer.from(sign(raw, t, secret), "hex"),
		)
	)
		throw new Problem(403, "Invalid signature.");
	const e = z
		.strictObject({
			id: z.uuid(),
			livemode: z.literal(false),
			owner: z.string().max(64),
			status: state,
			created: z.number().int().max(now),
			expires: z.number().int(),
		})
		.parse(JSON.parse(raw));
	return !!store.db
		.prepare("INSERT OR IGNORE INTO events VALUES(?,?,?,?,?)")
		.run(e.id, e.owner, e.status, e.created, e.expires).changes;
}
