import type { City, Location } from "./cities.ts";
import {
	activities,
	routes,
	type Theme,
	type Activity,
	type WorldTrip,
} from "./trip.ts";
import { clock } from "../travel/brief.ts";
import { distance } from "../travel/plan.ts";

export type Day = NonNullable<WorldTrip["day"]>;
export const themes = Object.keys(routes) as Theme[];
export const reviewDate = "2026-12-31";

export function chapterArt(activity: Activity) {
	if (activity === "square" || activity === "landmark") return "square";
	if (activity === "view" || activity === "sunset") return "view";
	if (activity === "market" || activity === "bakery") return "market";
	if (["streetFood", "food", "cafe"].includes(activity)) return "taste";
	if (["craft", "art"].includes(activity)) return "craft";
	if (["garden", "trail"].includes(activity)) return "garden";
	if (["history", "museum", "oldTown", "bookshop"].includes(activity))
		return "history";
	if (["theater", "music", "arcade"].includes(activity)) return "music";
	return "photo";
}

export function localMoney(value: number, currency: string, language: string) {
	return new Intl.NumberFormat(language === "es" ? "es-ES" : "en-GB", {
		style: "currency",
		currency,
		maximumFractionDigits: 0,
	}).format(value);
}

type Stop = WorldTrip["stops"][number];
const optional = new Set<Activity>([
	"market",
	"streetFood",
	"food",
	"bakery",
	"craft",
	"cafe",
	"music",
	"arcade",
	"theater",
	"bookshop",
]);
const duration: Partial<Record<Activity, number>> = {
	market: 40,
	food: 55,
	garden: 40,
	trail: 45,
	cafe: 35,
};
export function capacity(hours: Day["hours"]) {
	return hours === 3 ? 3 : hours === 6 ? 4 : 5;
}
export function admission(city: City, day: Day) {
	return city.ticket.price * day.people;
}
function venue(city: City, day: Day, activity: Activity) {
	const ticket =
		activity === "museum" &&
		(day.budget === null || admission(city, day) <= day.budget);
	const point = ticket ? city.ticket.place : city.places[activity];
	const access = ticket
		? "ticket"
		: optional.has(activity) && day.budget !== 0
			? "optional"
			: "outdoors";
	const minutes = ticket ? 90 : (duration[activity] ?? 25);
	return { activity, point, access, minutes } as const;
}
// Editorial points give an approximation. Allow for street layouts and crossings.
export function leg(from: Location, to: Location) {
	const metres =
		Math.ceil(
			(distance({ lat: from[1], lon: from[2] }, { lat: to[1], lon: to[2] }) *
				1.35) /
				50,
		) * 50;
	return { metres, walk: Math.ceil(metres / 70) };
}

export function planStops(
	city: City | undefined,
	day: Day,
	choices: Activity[],
): Stop[] {
	const days = day.days ?? 1;
	const exact = day.theme === "Mix your own";
	const preferred = exact ? choices : [...routes[day.theme]];
	if (!exact && day.theme === "City highlights" && day.hours > 3)
		preferred.push("museum");
	const pool = new Set<Activity>(
		exact ? choices : [...preferred, ...activities],
	);
	const result: Stop[] = [];
	for (let d = 0; d < days; d++) {
		const left = days - d;
		const max = Math.min(capacity(day.hours), Math.ceil(pool.size / left));
		let last: Location | undefined;
		let elapsed = 0;
		for (let i = 0; i < max; i++) {
			let best: Activity | undefined;
			let bestScore = -Infinity,
				spent = 0;
			for (const id of pool) {
				const stop = city ? venue(city, day, id) : undefined;
				const travel = last && stop ? leg(last, stop.point) : null;
				const cost = (stop?.minutes ?? 30) + (travel?.walk ?? 0) + (i ? 10 : 0);
				if (elapsed + cost > day.hours * 60) continue;
				// Reserve at least one stop for each following day.
				if (pool.size < left) break;
				const rank = preferred.indexOf(id);
				const interest = rank < 0 ? 0 : 2200 - rank;
				const near = travel?.metres ?? 0;
				// Never bundle a distant excursion when a closer alternative is available.
				const includeVisit =
					day.theme === "A walk through history" ||
					(day.theme === "City highlights" && left === 1 && day.hours > 3);
				const score =
					interest -
					near -
					(near > 2200 ? 4000 : 0) +
					(id === "museum" && includeVisit ? 5000 : 0);
				if (score > bestScore) {
					bestScore = score;
					best = id;
					spent = cost;
				}
			}
			if (!best) break;
			pool.delete(best);
			result.push({
				activity: best,
				dayIndex: d,
				place: "",
				done: false,
				note: "",
			});
			if (city) last = venue(city, day, best).point;
			elapsed += spent;
		}
	}
	return result;
}
export function itinerary(city: City | undefined, day: Day, stops: Stop[]) {
	let elapsed = 0;
	let prev: Location | undefined;
	const chapters = stops.map(({ activity, place, dayIndex = 0 }, index) => {
		const target =
			city && !place.trim() ? venue(city, day, activity) : undefined;
		const point = target?.point;
		const first = !index || (stops[index - 1].dayIndex ?? 0) !== dayIndex;
		const travel = !first && prev && point ? leg(prev, point) : null;
		elapsed = first ? day.start * 60 : elapsed + 10 + (travel?.walk ?? 0);
		const time = clock(elapsed);
		const minutes = target?.minutes ?? 30;
		elapsed += minutes;
		prev = point;
		return {
			index,
			activity,
			dayIndex,
			point,
			time,
			end: clock(elapsed),
			travel,
			place: point?.[0] ?? place.trim(),
			access: target?.access ?? "unknown",
		};
	});
	const tickets =
		city && chapters.some((s) => s.access === "ticket")
			? admission(city, day)
			: 0;
	const remaining = day.budget === null ? null : day.budget - tickets;
	const extras = chapters.filter(
		(s) => s.access === "optional" || s.access === "unknown",
	).length;
	return {
		chapters,
		tickets,
		remaining,
		allowance:
			extras && remaining !== null ? Math.floor(remaining / extras) : null,
		excluded:
			!!city &&
			day.budget !== null &&
			admission(city, day) > day.budget &&
			chapters.some((s) => s.activity === "museum" && s.access === "outdoors"),
	};
}
export type Chapter = ReturnType<typeof itinerary>["chapters"][number];

export function mapRoute(city: string, chapters: Chapter[]) {
	const names = chapters.map((c) => `${c.place}, ${city}`);
	if (names.length < 2 || chapters.some((c) => !c.place)) return null;
	const query = new URLSearchParams({
		api: "1",
		travelmode: "walking",
		origin: names[0],
		destination: names[names.length - 1],
	});
	if (names.length > 2) query.set("waypoints", names.slice(1, -1).join("|"));
	return `https://www.google.com/maps/dir/?${query}`;
}
