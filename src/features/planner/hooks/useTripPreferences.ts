import { useState } from "react";
import { type Guide } from "../../../domain/city/cities.ts";
import { planStops, type Day } from "../../../domain/city/itinerary.ts";
import {
	activities,
	defaults,
	routes,
	type Activity,
	type Role,
} from "../../../domain/city/trip.ts";

export function useTripPreferences(role: Role, city?: Guide) {
	const [theme, selectTheme] = useState(defaults[role]);
	const [picks, setPicks] = useState<Record<string, Activity[]>>({});
	const guideKey = city?.name ?? "";
	const choices =
		picks[guideKey] ??
		(city?.community
			? activities.filter((a) => city.places[a]).slice(0, 3)
			: routes["Mix your own"]);
	function choose(next: Activity[]) {
		setPicks((previous) => ({ ...previous, [guideKey]: next }));
	}
	const [alias, rename] = useState("");
	const [days, stay] = useState(1);
	const [hours, setHours] = useState<Day["hours"]>(6);
	const [time, begin] = useState(10);
	const [people, group] = useState(1);
	const currency = city?.currency ?? "EUR";
	const [amounts, setAmounts] = useState<Record<string, string>>({});
	const amount = amounts[currency] ?? "";
	function limit(value: string) {
		setAmounts((previous) => ({ ...previous, [currency]: value }));
	}
	const budget = amount === "" ? null : Number(amount);
	const day = { theme, days, hours, start: time, budget, people };
	const custom = theme === "Mix your own";
	const stops = planStops(city, day, choices);
	const missing = custom ? choices.length - stops.length : 0;
	const valid =
		stops.length > 0 && days === new Set(stops.map((s) => s.dayIndex)).size;

	return {
		day,
		stops,
		valid,
		custom,
		choices,
		alias,
		interests: { theme, selectTheme, choices, choose, custom, alias, rename },
		schedule: { days, stay, hours, setHours, time, begin, missing },
		spending: { day, stops, currency, amount, limit, group },
	};
}
export type TripPreferences = ReturnType<typeof useTripPreferences>;
