import { useState } from "react";
import { useLanguage } from "../../../shared/i18n/hooks/useLanguage.ts";
import type { Trip } from "../../../domain/library.ts";
import { today, type Memory } from "../../../domain/journal.ts";
import { places, ids, type Id } from "../../../domain/park-walk/catalog.ts";
import { current } from "../../../domain/park-walk/adventure.ts";
import { destination } from "../../../domain/city/trip.ts";
import { missions } from "../../../domain/city/content.ts";
import { chapterArt, itinerary } from "../../../domain/city/itinerary.ts";
import { cityFor } from "../../../domain/city/cities.ts";
import { communityGuide } from "../../../domain/city/community.ts";
import { useCatalog } from "../../../shared/city/hooks/useCatalog.ts";

const parkArt: Record<Id, string> = {
	heroes: "square",
	hall: "craft",
	fine: "history",
	castle: "view",
	music: "music",
	roof: "garden",
	zoom: "photo",
};

export type Entry = {
	key: string;
	title: string;
	note: string;
	rating?: number;
	detail: string;
	art: string;
	visited: boolean;
	change: (patch: { note?: string; rating?: number }) => void;
};

export function useJournalEntries(trip: Trip, save: (trip: Trip) => void) {
	const { language, t } = useLanguage();
	const catalog = useCatalog();
	const world = "stops" in trip;
	const city = world
		? trip.day
			? t(trip.city)
			: destination(trip, language)
		: "Budapest";
	const row =
		world &&
		catalog?.find(
			([name, code]) => name === trip.city && code === trip.country,
		);
	const guide = world
		? (cityFor(trip) ?? (row ? communityGuide(row) : undefined))
		: undefined;
	const plan =
		world && trip.day ? itinerary(guide, trip.day, trip.stops) : undefined;
	const journal = trip.journal ?? { reflection: "", memories: [] };
	function store(memories: Memory[]) {
		save({ ...trip, journal: { ...journal, memories } });
	}
	function changeMemory(uid: string, patch: Partial<Memory>) {
		store(
			journal.memories.map((m) => (m.uid === uid ? { ...m, ...patch } : m)),
		);
	}
	function add() {
		const uid = crypto.randomUUID();
		store([...journal.memories, { uid, title: "", note: "", date: today() }]);
		requestAnimationFrame(() => document.getElementById(uid)?.focus());
	}
	const planned: Entry[] = world
		? trip.stops.map((s, i) => ({
				key: s.activity,
				title:
					plan?.chapters[i].place ||
					s.place.trim() ||
					t(missions[s.activity][0]),
				note: s.note,
				rating: s.rating,
				visited: s.done,
				detail: t("Day") + " " + ((s.dayIndex ?? 0) + 1),
				art: chapterArt(s.activity),
				change: (patch) =>
					save({
						...trip,
						stops: trip.stops.map((stop) =>
							s === stop ? { ...stop, ...patch } : stop,
						),
					}),
			}))
		: ids.map((id) => {
				const day = current(trip).order.findIndex((stops) =>
					stops.includes(id),
				);
				return {
					key: id,
					title: t(places[id].name),
					note: trip.notes[id] ?? "",
					rating: trip.ratings?.[id],
					visited: trip.done.includes(id),
					detail: day >= 0 ? t("Day") + " " + (day + 1) : "",
					art: parkArt[id],
					change: (patch) =>
						save({
							...trip,
							...("rating" in patch
								? { ratings: { ...trip.ratings, [id]: patch.rating } }
								: { notes: { ...trip.notes, [id]: patch.note } }),
						}),
				};
			});
	const [initialNotes] = useState(
		() => new Set(planned.filter((e) => e.note.trim()).map((e) => e.key)),
	);
	const visits = planned.filter(
		(e) => e.visited || e.note.trim() || initialNotes.has(e.key),
	);
	const extras: Entry[] = journal.memories.map((m) => ({
		key: m.uid,
		title: m.title,
		note: m.note,
		detail: m.date,
		visited: true,
		rating: m.rating,
		art: "photo",
		change: (patch) => changeMemory(m.uid, patch),
	}));
	const entries = [...visits, ...extras];
	const scores = entries.flatMap((e) => (e.rating ? [e.rating] : []));
	const mean = scores.length
		? (scores.reduce((a, b) => a + b, 0) / scores.length).toLocaleString(
				language,
				{ maximumFractionDigits: 1 },
			)
		: "";

	function remove(key: string) {
		store(journal.memories.filter((m) => m.uid !== key));
	}
	return {
		city,
		guide,
		planned,
		journal,
		add,
		changeMemory,
		remove,
		entries,
		extraCount: extras.length,
		visitCount: visits.length,
		ratingCount: scores.length,
		mean,
	};
}
export type JournalEntries = ReturnType<typeof useJournalEntries>;
