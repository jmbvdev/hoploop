import { useState, useMemo } from "react";
import { translate } from "../../../shared/i18n/language.ts";
import { communityGuide } from "../../../domain/city/community.ts";
import { useCatalog } from "../../../shared/city/hooks/useCatalog.ts";
import { cities } from "../../../domain/city/cities.ts";
import { normalize, aliases } from "../utils/destinations.ts";

export function useDestinationSearch() {
	const list = useCatalog();
	const [visible, expand] = useState(6);
	const [query, search] = useState("");
	const [selected, select] = useState(cities[0].name);
	const match = normalize(query);
	const options = useMemo(
		() =>
			[
				...cities.map((c) => ({ name: c.name, code: c.code, scene: c.scene })),
				...(list ?? []).map(([name, code]) => ({ name, code, scene: "" })),
			].map((option) => ({
				...option,
				terms: [
					option.name,
					translate("es", option.name),
					...(aliases[option.name] ?? []),
				].map(normalize),
			})),
		[list],
	);
	const results = match
		? options.filter((c) => c.terms.some((term) => term.includes(match)))
		: options;
	const currentOption = results.find((c) => c.name === selected) ?? results[0];
	const listing = list?.find((row) => row[0] === currentOption?.name);
	const current = listing
		? communityGuide(listing)
		: cities.find((c) => c.name === currentOption?.name);
	const city = current?.name ?? query.trim();
	const ready = Boolean(city && (current || list));

	function updateQuery(value: string) {
		search(value);
		expand(6);
		select("");
	}
	return {
		current,
		city,
		ready,
		list,
		query,
		updateQuery,
		results,
		visible,
		select,
		currentOption,
		showMore: () => expand(visible + 12),
	};
}
export type DestinationSearch = ReturnType<typeof useDestinationSearch>;
