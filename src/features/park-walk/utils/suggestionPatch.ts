import type { Brief } from "../../../domain/park-walk/brief.ts";
import type { Suggestion } from "../../../domain/park-walk/suggestion.ts";
import { currencyFactor } from "./currency.ts";
export function suggestionPatch(suggestion: Suggestion): Partial<Brief> {
	return {
		...(suggestion.start ? { start: suggestion.start } : {}),
		...(suggestion.end ? { end: suggestion.end } : {}),
		...(suggestion.people
			? {
					people: suggestion.people,
					party: suggestion.people === 1 ? "Solo" : "Custom",
				}
			: {}),
		...(suggestion.pace ? { pace: suggestion.pace } : {}),
		...(suggestion.currency && suggestion.budget !== null
			? {
					budget: Math.round(
						suggestion.budget * currencyFactor(suggestion.currency),
					),
					currency: suggestion.currency,
					reserves: {
						Food: null,
						Transport: null,
						Accommodation: null,
						Flights: null,
					},
				}
			: {}),
		...(suggestion.interests.length
			? {
					primary: suggestion.interests[0],
					interests: suggestion.interests.slice(1),
				}
			: {}),
	};
}
