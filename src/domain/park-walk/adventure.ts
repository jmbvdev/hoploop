import { journalSchema, rating } from "../journal.ts";
import { z } from "zod";
import { briefSchema, categories, id, money, type Brief } from "./brief.ts";
import { ids, type Id } from "./catalog.ts";
import { plan, keys, sequence } from "./plan.ts";
const list = z
	.array(id)
	.max(ids.length)
	.refine((a) => a.length === new Set(a).size);
const revision = z.strictObject({
	brief: briefSchema,
	order: z.array(list).min(1).max(2),
	label: z.string().max(80),
	starts: z.partialRecord(id, z.number().int().min(360).max(1320)).optional(),
});
export const adventureSchema = z.strictObject({
	uid: z.uuid(),
	journal: journalSchema.optional(),
	ratings: z.partialRecord(id, rating).optional(),
	history: z.array(revision).min(1).max(50),
	done: list,
	locked: list,
	notes: z.partialRecord(id, z.string().max(500)),
	expenses: z
		.array(
			z.strictObject({
				day: z.number().int().min(0).max(1),
				category: z.enum(categories),
				amount: money,
			}),
		)
		.max(100),
});
export type Adventure = z.infer<typeof adventureSchema>;
export function create(brief: Brief, p = plan(brief)): Adventure {
	return {
		uid: crypto.randomUUID(),
		history: [{ brief, order: sequence(p), label: "First route" }],
		done: [],
		locked: [],
		notes: {},
		expenses: [],
	};
}
export const current = (a: Adventure) => a.history[a.history.length - 1];
export function route(a: Adventure) {
	const { brief, order, starts } = current(a);
	return plan(brief, { order, starts });
}
export function awards(a: Adventure) {
	const count = new Set(a.done).size;
	return {
		xp: 25 * count,
		badges: [
			...(count ? ["First steps"] : []),
			...(count >= 3 ? ["Park explorer"] : []),
			...(count >= 5 ? ["Local lens"] : []),
		],
	};
}
export function complete(a: Adventure, id: Id): Adventure {
	if (a.done.includes(id)) return a;
	if (!keys(route(a)).includes(id)) throw Error("Visit is outside this route.");
	return { ...a, done: [...a.done, id] };
}
export function revise(
	a: Adventure,
	brief: Brief,
	change: { rain?: boolean; closed?: Id[]; order?: Id[][] },
	label: string,
): Adventure {
	const protectedIds = Array.from(new Set([...a.done, ...a.locked]));
	if (change.closed?.some((id) => protectedIds.includes(id)))
		throw Error("Completed or locked visits cannot be replaced.");
	const next = plan(brief, {
		...change,
		protected: protectedIds,
		fixed: route(a),
	});
	const starts = Object.fromEntries(
		next.flatMap((d) =>
			d.stops
				.filter((s) => protectedIds.includes(s.id))
				.map((s) => [s.id, s.start]),
		),
	);
	const revision = { brief, order: sequence(next), label, starts };
	const result = { ...a, history: [...a.history.slice(-49), revision] };
	// An order must reproduce all anchored times without hidden schedule state.
	verifyProgress(a, result);
	return result;
}
function verifyProgress(previous: Adventure, next: Adventure) {
	const p = route(next);
	for (const day of route(previous))
		for (const stop of day.stops) {
			if (
				!previous.done.includes(stop.id) &&
				(!previous.locked.includes(stop.id) || !next.locked.includes(stop.id))
			)
				continue;
			if (
				!p.some(
					(d) =>
						d.date === day.date &&
						d.stops.some(
							(s) =>
								s.id === stop.id &&
								s.start === stop.start &&
								s.end === stop.end,
						),
				)
			)
				throw Error(
					"The new route would move a protected visit. Keep the original or change another stop.",
				);
		}
}
export function undo(a: Adventure) {
	if (a.history.length < 2) return a;
	const next = { ...a, history: a.history.slice(0, -1) };
	verifyProgress(a, next);
	return next;
}
export function validateSave(value: unknown, previous?: Adventure) {
	const a = adventureSchema.parse(value);
	const planned = keys(route(a));
	if (a.ratings && ids.some((key) => a.ratings?.[key] && !a.done.includes(key)))
		throw Error("Unvisited rating");
	if ([...a.done, ...a.locked].some((i) => !planned.includes(i)))
		throw Error("Unknown completion");
	if (previous) {
		if (previous.done.some((i) => !a.done.includes(i)))
			throw Error("Completion conflict");
		verifyProgress(previous, a);
	}
	return a;
}
export function mergeOffline(local: Adventure, remote: Adventure) {
	if (
		local.uid !== remote.uid ||
		JSON.stringify(local.history) !== JSON.stringify(remote.history) ||
		JSON.stringify(local.expenses) !== JSON.stringify(remote.expenses) ||
		JSON.stringify(local.ratings) !== JSON.stringify(remote.ratings) ||
		JSON.stringify(local.journal) !== JSON.stringify(remote.journal) ||
		JSON.stringify(local.notes) !== JSON.stringify(remote.notes) ||
		JSON.stringify(local.locked) !== JSON.stringify(remote.locked)
	)
		throw Error(
			"Two different edits. Export a copy before choosing which route to keep.",
		);
	return local.done.reduce(complete, remote);
}
