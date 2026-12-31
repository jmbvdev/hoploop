import type { Guide, Location } from "./cities.ts";
import { expeditions } from "./expeditions.ts";
import { leg, type Chapter } from "./itinerary.ts";

type Idea = { point: Location; category?: string; page?: string };
function proximity(point: Location, stops: Chapter[]) {
	const nearby = stops.flatMap((s) =>
		s.point ? [leg(s.point, point).metres] : [],
	);
	return nearby.length ? Math.min(...nearby) : Infinity;
}

export function daySuggestions(
	city: Guide,
	chapters: Chapter[],
	active: number,
) {
	const field = city.community ? undefined : expeditions[city.name];
	const trails = field?.trails ?? [];
	const days = Array.from(new Set(chapters.map((c) => c.dayIndex)), (d) =>
		chapters.filter((c) => c.dayIndex === d),
	);
	const choices: Idea[] = city.listings ?? [
		...Object.values(city.places).map((point) => ({ point })),
		...trails.flatMap((r) => r.points.map((point) => ({ point }))),
	];
	const planned = new Set(chapters.map((c) => c.place));
	const unique = new Map(
		choices.filter((c) => !planned.has(c.point[0])).map((c) => [c.point[0], c]),
	);
	// Deal one alternative to each day at a time so later days also get nearby picks.
	const ranks = days.map((stops) =>
		[...unique.values()]
			.map((item) => ({ ...item, distance: proximity(item.point, stops) }))
			.filter((c) => Number.isFinite(c.distance))
			.sort((a, b) => a.distance - b.distance),
	);
	const picks = ranks.map(() => [] as (Idea & { distance: number })[]);
	for (let i = 0; i < 8; i++) {
		for (const [d, options] of ranks.entries()) {
			const best = options.find((o) => unique.has(o.point[0]));
			if (!best) continue;
			picks[d].push(best);
			unique.delete(best.point[0]);
		}
	}
	const remaining = new Set(trails);
	let first = trails[0];
	for (const stops of days.slice(0, active + 1)) {
		if (!remaining.size) for (const route of trails) remaining.add(route);
		first = [...remaining].sort(
			(a, b) => proximity(a.points[0], stops) - proximity(b.points[0], stops),
		)[0];
		remaining.delete(first);
	}
	const ideas = picks[active] ?? [];
	// Only propose a self-guided walk when consecutive suggestions are close together.
	const nearby = ideas.filter((i) => i.distance <= 1800);
	const walk: Location[] = [];
	while (nearby.length && walk.length < 3) {
		const prev = walk.at(-1);
		if (prev)
			nearby.sort(
				(a, b) => leg(prev, a.point).metres - leg(prev, b.point).metres,
			);
		const next = nearby.shift();
		if (!next || (prev && leg(prev, next.point).metres > 1800)) break;
		walk.push(next.point);
	}
	return { field, ideas, walk, trails, first };
}
export function walkingMinutes(points: Location[]) {
	return points
		.slice(1)
		.reduce((total, point, i) => total + leg(points[i], point).walk, 0);
}
export function photoUrl(city: string, place: string) {
	return (
		"https://www.google.com/search?" +
		new URLSearchParams({
			udm: "2",
			q: [place, city].filter(Boolean).join(", "),
		})
	);
}
