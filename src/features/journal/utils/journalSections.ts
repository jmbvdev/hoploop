import type { Trip } from "../../../domain/library.ts";
import { awards, current, route } from "../../../domain/park-walk/adventure.ts";
import { clock } from "../../../domain/clock.ts";
import type { Language } from "../../../shared/i18n/language.ts";
import { translate } from "../../../shared/i18n/language.ts";
import type { Guide } from "../../../domain/city/cities.ts";
import { expeditions } from "../../../domain/city/expeditions.ts";
import { roles } from "../../../domain/city/trip.ts";
import { itinerary, localMoney } from "../../../domain/city/itinerary.ts";

type RecordEntry = {
	key: string;
	title: string;
	note: string;
	visited: boolean;
	rating?: number;
};
export type Snapshot = {
	trip: Trip;
	city: string;
	language: Language;
	guide?: Guide;
	planned: RecordEntry[];
	mean: string;
};
export type Story = { title: string; detail?: string; text?: string };
export type Stamp =
	"compass" | "watch" | "coins" | "square" | "market" | "view";
export type Section = { heading: string; items: Story[]; stamp: Stamp };
const join = (...parts: (string | undefined)[]) =>
	parts.filter(Boolean).join(" · ");

export function journalSections({
	trip,
	city,
	language,
	guide,
	planned,
	mean,
}: Snapshot) {
	const t = (key: string) => translate(language, key);
	const sections: Section[] = [];
	function add(stamp: Stamp, heading: string, items: Story[]) {
		if (items.length) sections.push({ stamp, heading, items });
	}
	const dayLabel = (day: number) => t("Day") + " " + (day + 1);
	const score = (n?: number) => (n ? n + "/5" : "");
	const stop = (entry: RecordEntry, time?: string): Story => ({
		title: entry.title,
		detail: join(
			time,
			t(entry.visited ? "Visited" : "Not visited yet"),
			score(entry.rating),
		),
		text: entry.note,
	});
	const visited = planned.filter((e) => e.visited).length;
	const summary = join(
		visited + "/" + planned.length + " " + t("stops visited"),
		mean && t("Average rating") + " " + mean + "/5",
	);
	const journal = trip.journal;
	const front: Story[] = [];
	if (journal?.reflection.trim())
		front.push({
			title: t("What will you remember most?"),
			text: journal.reflection,
		});
	const costs: Story[] = [];
	const finds: Story[] = [];
	let caption: string;
	if ("stops" in trip) {
		const day = trip.day;
		caption = join(trip.name, t(trip.role), day && t(day.theme));
		const plan = day && itinerary(guide, day, trip.stops);
		if (day) {
			const currency = guide?.currency ?? "EUR";
			costs.push({
				title: t("Total group budget"),
				detail:
					day.budget === null
						? t("No limit")
						: localMoney(day.budget, currency, language),
			});
			if (plan?.tickets)
				costs.push({
					title: t("Estimated tickets"),
					detail: localMoney(plan.tickets, currency, language),
				});
			front.unshift({
				title: join(
					(day.days ?? 1) + " " + t((day.days ?? 1) === 1 ? "day" : "days"),
					day.hours + " h " + t("per day"),
					t("Travelers") + " " + day.people,
				),
			});
		}
		for (let d = 0; d < (day?.days ?? 1); d++) {
			add(
				"watch",
				dayLabel(d),
				planned.flatMap((e, i) => {
					if ((trip.stops[i].dayIndex ?? 0) !== d) return [];
					const chapter = plan?.chapters[i];
					return [
						stop(e, chapter ? chapter.time + " - " + chapter.end : undefined),
					];
				}),
			);
		}
		for (const id of trip.discoveries ?? []) {
			const trail = expeditions[trip.city]?.trails.find((r) => r.id === id);
			if (trail)
				finds.push({
					title: t(trail.title),
					detail: join(...trail.points.map((p) => p[0])),
					text: t(trail.fact) + "\n" + trail.source,
				});
		}
	} else {
		const { brief } = current(trip);
		caption = join(
			t(brief.primary),
			t(brief.party),
			t("Travelers") + " " + brief.people,
		);
		const money = (n: number) =>
			new Intl.NumberFormat(language === "es" ? "es-ES" : "en-GB", {
				style: "currency",
				currency: brief.currency,
			}).format(n / (brief.currency === "EUR" ? 100 : 1));
		const days = route(trip);
		const included = new Set<string>();
		for (const [d, day] of days.entries()) {
			add(
				"watch",
				join(dayLabel(d), day.date),
				day.stops.flatMap((s) => {
					const e = planned.find((item) => item.key === s.id);
					if (!e) return [];
					included.add(e.key);
					return [stop(e, clock(s.start) + " - " + clock(s.end))];
				}),
			);
		}
		add(
			"square",
			t("Other places"),
			planned
				.filter(
					(e) => !included.has(e.key) && (e.visited || e.note || e.rating),
				)
				.map((e) => stop(e)),
		);
		if (brief.notes) front.push({ title: t("Trip notes"), text: brief.notes });
		const { xp, badges } = awards(trip);
		if (xp) finds.push({ title: xp + " XP", detail: join(...badges.map(t)) });
		costs.push({
			title: t("Total group budget"),
			detail: money(brief.budget * (brief.perPerson ? brief.people : 1)),
		});
		for (const [key, value] of Object.entries(brief.reserves)) {
			if (value !== null)
				costs.push({
					title: join(t("Set aside"), t(key)),
					detail: join(
						money(value * (brief.perPerson ? brief.people : 1)),
						brief.paid.some((v) => v === key) ? t("Already paid") : "",
					),
				});
		}
		if (trip.expenses.length) {
			costs.push({
				title: t("Recorded expenses"),
				detail: money(trip.expenses.reduce((total, e) => total + e.amount, 0)),
			});
			for (const e of trip.expenses)
				costs.push({
					title: join(dayLabel(e.day), t(e.category)),
					detail: money(e.amount),
				});
		}
	}
	if (front.length)
		sections.unshift({
			stamp: "compass",
			heading: t("Trip overview"),
			items: front,
		});
	add(
		"view",
		t("Extra memories"),
		(journal?.memories ?? []).map((m) => ({
			title: m.title || t("Extra memory"),
			detail: join(m.date, score(m.rating)),
			text: m.note,
		})),
	);
	add("market", t("Discoveries"), finds);
	add("coins", t("Budget"), costs);
	return {
		city,
		summary,
		caption,
		sections,
		title: t("Travel journal"),
		scene: "stops" in trip ? guide?.scene : "budapest",
		hero: "stops" in trip ? roles.indexOf(trip.role) : 0,
	};
}
