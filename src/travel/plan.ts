import { type Brief, available, briefSchema, ticket } from "./brief.ts";
import { type Id, ids, places } from "./catalog.ts";
export type Stop = {
	id: Id;
	start: number;
	end: number;
	cost: number;
	metres: number;
	walk: number;
	breakMinutes: number;
};
export type Chapter = { date: string; stops: Stop[] };
export type Plan = Chapter[];
export type Change = {
	rain?: boolean;
	closed?: Id[];
	fixed?: Plan;
	starts?: Partial<Record<Id, number>>;
	protected?: Id[];
	order?: Id[][];
};
const radians = Math.PI / 180;
export function distance(
	a: { lat: number; lon: number },
	b: { lat: number; lon: number },
) {
	return Math.round(
		111195 *
			Math.hypot(
				a.lat - b.lat,
				(a.lon - b.lon) * Math.cos(((a.lat + b.lat) * radians) / 2),
			),
	);
}
const matrix = new Map(
	ids.flatMap((a) =>
		ids.map(
			(b) => [a + b, Math.ceil(distance(places[a], places[b]) * 1.45)] as const,
		),
	),
);
export function open(id: Id, date: string) {
	if (!places[id].indoor) return true;
	return (
		new Date(date).getUTCDay() !== 1 &&
		!["2026-12-31", "2027-01-01"].includes(date) &&
		!(
			id === "zoom" && ["2026-12-24", "2026-12-25", "2026-12-26"].includes(date)
		)
	);
}
export const total = (p: Plan) =>
	p.flatMap((d) => d.stops).reduce((n, s) => n + s.cost, 0);
export const sequence = (p: Plan) => p.map((d) => d.stops.map((s) => s.id));
export const keys = (p: Plan) => sequence(p).flat();
export function affinity(b: Brief, id: Id) {
	const tags = places[id].tags;
	return (
		(tags.includes(b.primary) ? 5 : 0) +
		new Set(b.interests.filter((t) => tags.includes(t))).size * 2
	);
}
function schedule(
	b: Brief,
	date: string,
	stops: Stop[],
	id: Id,
	anchor?: Stop,
	savedStart?: number,
): Stop | undefined {
	const p = places[id],
		prev = stops.at(-1);
	if (!open(id, date) || b.avoid.includes(id) || (!b.includeTickets && p.huf))
		return;
	const metres = matrix.get((prev?.id ?? b.origin) + id) ?? 0;
	if (b.walking === "Short legs" && metres > 450) return;
	const walk = Math.ceil(
		metres / { Relaxed: 48, Balanced: 63, Active: 76 }[b.pace],
	);
	const now = prev?.end ?? Math.max(b.from, date === b.start ? b.arrival : 0);
	const duration = Math.ceil(
		p.minutes * { Relaxed: 1.25, Balanced: 1, Active: 0.9 }[b.pace],
	);
	const buffer = prev ? { Relaxed: 15, Balanced: 10, Active: 5 }[b.pace] : 0;
	const earliest = Math.max(now + walk + buffer, p.indoor ? 600 : 0);
	const lunch =
		prev &&
		!stops.some((s) => s.breakMinutes >= 40) &&
		now < 840 &&
		earliest + duration > 780
			? 45
			: 0;
	const start = anchor?.start ?? savedStart ?? earliest + lunch,
		end = start + duration;
	if (
		start < earliest + lunch ||
		(anchor && end !== anchor.end) ||
		end >
			Math.min(
				b.to,
				date === b.end ? b.departure : 1440,
				p.indoor ? (id === "fine" ? 1050 : 1080) : 1440,
			)
	)
		return;
	return {
		id,
		start,
		end,
		metres,
		walk,
		cost: ticket(p.huf, b),
		breakMinutes: buffer + lunch,
	};
}
// Search every feasible prefix in this seven-stop catalogue. Only changes in this slice
// may replace a protected visit's incoming leg. The date and visit window stay fixed.
export function plan(raw: Brief, change: Change = {}): Plan {
	const b = briefSchema.parse(raw);
	const dates = b.start === b.end ? [b.start] : [b.start, b.end];
	const cap = { Relaxed: 3, Balanced: 4, Active: 5 }[b.pace];
	const protectedIds = change.protected ?? [];
	const anchors = new Map(
		(change.fixed ?? []).flatMap((d) =>
			d.stops
				.filter((s) => protectedIds.includes(s.id))
				.map((s) => [s.id, { date: d.date, stop: s }] as const),
		),
	);
	if (protectedIds.some((id) => !anchors.has(id)))
		throw Error("A protected visit is missing.");
	const order = change.order;
	if (
		order &&
		(order.length !== dates.length ||
			new Set(order.flat()).size !== order.flat().length)
	)
		throw Error("Check the chapter order.");
	const limit = available(b);
	let best: Plan | undefined,
		score = -Infinity;
	const used = new Set<Id>();
	const chapters: Plan = dates.map((date) => ({ date, stops: [] }));
	function visit(day: number, spent: number, value: number) {
		const { date, stops } = chapters[day];
		if (stops.length && (!order || order[day].length === stops.length)) {
			if (day + 1 < dates.length) visit(day + 1, spent, value);
			else if (
				value > score &&
				[...b.must, ...protectedIds].every((id) => used.has(id))
			) {
				best = chapters.map((d) => ({ ...d, stops: [...d.stops] }));
				score = value;
			}
		}
		if (stops.length >= cap) return;
		const options = order
			? order[day].slice(stops.length, stops.length + 1)
			: ids;
		for (const id of options) {
			const anchor = anchors.get(id);
			if (
				used.has(id) ||
				(anchor && anchor.date !== date) ||
				(change.closed?.includes(id) && !anchor)
			)
				continue;
			const next = schedule(
				b,
				date,
				stops,
				id,
				anchor?.stop,
				change.starts?.[id],
			);
			if (!next || spent + next.cost > limit) continue;
			const preference =
				affinity(b, id) * 10 +
				(change.rain && !places[id].indoor && !anchor ? -200 : 0);
			const gap = next.start - (stops.at(-1)?.end ?? b.from);
			used.add(id);
			stops.push(next);
			visit(
				day,
				spent + next.cost,
				value +
					115 +
					preference -
					next.metres / 60 -
					gap / 12 -
					stops.length * 3,
			);
			stops.pop();
			used.delete(id);
		}
	}
	visit(0, 0, 0);
	if (!best)
		throw Error(
			"No feasible route. Check closed or required stops, locked times, walking limits, daily hours and ticket budget.",
		);
	return best;
}
