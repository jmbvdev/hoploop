import type { City } from "./cities.ts";
import { routes, type Theme, type Activity, type WorldTrip } from "./trip.ts";

export type Day = NonNullable<WorldTrip["day"]>;
export const themes = Object.keys(routes) as Theme[];
export const reviewDate = "2026-12-31";

export function chapterArt(activity: Activity) {
	if (["market", "streetFood", "food", "bakery", "cafe"].includes(activity))
		return "taste";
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

const firstStops: Partial<Record<Theme, Activity[]>> = {
	"City highlights": ["square", "landmark", "museum", "view"],
	"A walk through history": ["museum", "history", "oldTown"],
};
const extensions: Partial<Record<Theme, Activity>> = {
	"City highlights": "sunset",
	"Crafts and flavors": "cafe",
	"Slow travel": "trail",
	"Food tour": "cafe",
	"Photo walk": "square",
	"A walk through history": "landmark",
	"Games and live music": "food",
};

export function dayRoute(
	day: Day,
	choices: Activity[],
	city?: City,
): Activity[] {
	if (day.theme === "Mix your own") return choices;
	let ids: Activity[] = [...(firstStops[day.theme] ?? routes[day.theme])];
	// For short days, skip the interior on a highlights walk. The history route prioritizes it.
	if (day.hours === 3) {
		if (day.theme === "City highlights") ids = ["square", "landmark", "view"];
		if (day.theme === "Food tour")
			ids =
				city?.local.activity === "bakery"
					? ["market", "food", "bakery"]
					: ["market", "streetFood", "food"];
		if (day.theme === "Photo walk") ids = ["art", "photo", "view"];
	}
	const extra = extensions[day.theme];
	if (extra && day.hours === 9) {
		if (day.theme === "Photo walk") ids.unshift(extra);
		else if (day.theme === "Games and live music") ids.splice(1, 0, extra);
		else ids.push(extra);
	}
	return ids;
}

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
export type Chapter = {
	activity: Activity;
	place: string;
	time: string;
	access: "ticket" | "outdoors" | "optional" | "unknown";
};
export function itinerary(
	city: City | undefined,
	day: Day,
	stops: Pick<WorldTrip["stops"][number], "activity" | "place">[],
) {
	const admission = city ? city.ticket.price * day.people : 0;
	const priceFits = day.budget === null || admission <= day.budget;
	const chapters = stops.map(({ activity, place }, index): Chapter => {
		const minutes =
			day.start * 60 + Math.floor((day.hours * 4 * index) / stops.length) * 15;
		const time =
			String(Math.floor(minutes / 60)).padStart(2, "0") +
			":" +
			String(minutes % 60).padStart(2, "0");
		if (!city || place.trim())
			return { activity, time, place: place.trim(), access: "unknown" };
		if (activity === "museum" && priceFits)
			return { activity, time, place: city.ticket.place, access: "ticket" };
		return {
			activity,
			time,
			place: city.places[activity],
			access:
				optional.has(activity) && day.budget !== 0 ? "optional" : "outdoors",
		};
	});
	const tickets = chapters.some((stop) => stop.access === "ticket")
		? admission
		: 0;
	const remaining = day.budget === null ? null : day.budget - tickets;
	const extras = chapters.filter((stop) => stop.access === "optional").length;
	return {
		chapters,
		tickets,
		remaining,
		allowance:
			extras && remaining !== null ? Math.floor(remaining / extras) : null,
		excluded:
			!!city &&
			!priceFits &&
			chapters.some(
				(stop) => stop.activity === "museum" && stop.access === "outdoors",
			),
	};
}
