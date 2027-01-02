import { useRef } from "react";
import { useLanguage } from "../../../shared/i18n/hooks/useLanguage.ts";
import type { Guide } from "../../../domain/city/cities.ts";
import { useTripProgress } from "./useTripProgress.ts";
import { missions } from "../../../domain/city/content.ts";
import type { WorldTrip } from "../../../domain/city/trip.ts";
import {
	itinerary,
	localMoney,
	mapRoute,
	type Day,
	type Chapter,
} from "../../../domain/city/itinerary.ts";

const areaLabels: Partial<Record<Chapter["activity"], string>> = {
	food: "Local cuisine",
	streetFood: "Street food",
	bakery: "Sweet treats",
	cafe: "Coffee break",
	market: "Market area",
	craft: "Crafts and shops",
	bookshop: "Books",
	music: "Music scene",
	theater: "Theater district",
	arcade: "Entertainment",
	view: "Views",
	sunset: "Evening views",
	museum: "Cultural walk",
};

export type ScheduleProps = {
	trip: WorldTrip;
	day: Day;
	save: (trip: WorldTrip) => void;
	journal: () => void;
};
export function useSchedule({
	trip,
	day,
	save,
	journal,
	city,
}: ScheduleProps & { city?: Guide }) {
	const { t, language } = useLanguage();
	const { index, pick, stop, count, next, update } = useTripProgress(
		trip,
		save,
	);
	const panel = useRef<HTMLElement>(null);
	const plan = itinerary(city, day, trip.stops);
	const chapter = plan.chapters[index];
	const active = chapter.dayIndex;
	const today = plan.chapters.filter((c) => c.dayIndex === active);
	const map = mapRoute(trip.city, today);
	const money = (n: number) => localMoney(n, city?.currency ?? "EUR", language);
	function select(i: number) {
		pick(i);
		if (window.matchMedia("(max-width:760px)").matches)
			requestAnimationFrame(() => panel.current?.focus());
	}
	const source = city?.community?.[stop.activity];
	function label(c: Chapter) {
		if (city?.community)
			return t(city.community[c.activity]?.category ?? "Suggested stop");
		if (!city) return t(missions[c.activity][0]);
		if (c.access === "ticket") return t("Cultural visit");
		return t(areaLabels[c.activity] ?? missions[c.activity][0]);
	}

	return {
		summary: { trip, day, city, plan, money },
		navigation: { count, trip, journal, city, day, active, pick, plan },
		list: { today, index, select, trip, label, money, plan },
		details: {
			panel,
			stop,
			index,
			chapter,
			label,
			city,
			day,
			trip,
			source,
			update,
			next,
			journal,
			select,
		},
		guide: { city, map, active, today, trip, index, select, plan, save },
	};
}
export type ScheduleModel = ReturnType<typeof useSchedule>;
