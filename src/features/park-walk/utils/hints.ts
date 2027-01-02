import type { Kind } from "../../../domain/park-walk/catalog.ts";
import type { Suggestion } from "../../../domain/park-walk/suggestion.ts";

const tags: [RegExp, Kind][] = [
	[/architect|arquitect/i, "Architect"],
	[/photo|foto/i, "Shutterbug"],
	[/muse|cultur|histor/i, "Culture Seeker"],
	[/food|cuisine|comida|gastronom/i, "Foodie"],
	[/garden|park|natur|jardín/i, "Nature Explorer"],
	[/landmark|sightsee|monument/i, "Sightseer"],
	[/nightlife|nocturn/i, "Night Owl"],
	[/wandering|pasear/i, "Wanderer"],
];
export function hints(text: string): Suggestion {
	const dates = text.match(/\b\d{4}-\d\d-\d\d\b/g) ?? [];
	const amount = text.match(
		/(?:€\s*(\d+(?:[.,]\d{1,2})?)|(\d+(?:[.,]\d{1,2})?)\s*(EUR|HUF|€))/i,
	);
	const group = text.match(
		/(?:\b(?:we are|somos)\s+(\d+)\b|\b(\d+)\s+(?:people|personas|travell?ers)\b)/i,
	);
	return {
		city: /\bbudapest\b/i.test(text) ? "Budapest" : null,
		start: dates[0] ?? null,
		end: dates[1] ?? null,
		people: group ? Number(group[1] ?? group[2]) : null,
		budget: amount ? Number((amount[1] ?? amount[2]).replace(",", ".")) : null,
		currency: amount
			? amount[3]?.toUpperCase() === "HUF"
				? "HUF"
				: "EUR"
			: null,
		pace: /relax|relajad|slow/i.test(text)
			? "Relaxed"
			: /active|intens|activ[oa]/i.test(text)
				? "Active"
				: null,
		interests: tags
			.filter(([regex]) => regex.test(text))
			.map(([, name]) => name),
	};
}
