import type { Guide } from "./cities.ts";
import { activities, type Activity } from "./trip.ts";

type Category = "see" | "do" | "buy" | "eat" | "drink";
type Entry = [string, number, number, Category, string];
export type Listing = [name: string, country: string, points: Entry[]];

const types: Record<Category, string> = {
	see: "Sightseeing",
	do: "Local activity",
	buy: "Shopping",
	eat: "Food stop",
	drink: "Drinks",
};
const matches: Partial<Record<Activity, RegExp>> = {
	square: /piazza|square|plaza|place |praça|platz|plein/i,
	museum: /museum|museo|musée|museu|muze/i,
	art: /gallery|art |arte|galerie|mural/i,
	garden: /park|garden|jard[ií]|parque|botanic|parco/i,
	market: /market|mercad|bazaar|bazar|marché|mercat/i,
	craft: /craft|pottery|workshop|artisan/i,
	bookshop: /book|librer|librair/i,
	theater: /theat|opera|teatr|théâtre/i,
	music: /concert|jazz|music|philharm/i,
	history: /castle|palac|fort |cathedral|historic|temple|mosque|church/i,
	cafe: /café|cafe|coffee|tea house/i,
	bakery: /bakery|pastry|dessert|pâtiss|cake|chocolat/i,
	view: /tower|view|lookout|terrace|mirador/i,
};
const slots: Record<Category, Activity[]> = {
	see: [
		"landmark",
		"photo",
		"oldTown",
		"history",
		"view",
		"square",
		"art",
		"garden",
		"museum",
		"sunset",
		"trail",
	],
	do: ["trail", "theater", "music", "arcade"],
	eat: ["food", "streetFood", "bakery", "cafe"],
	buy: ["market", "craft", "bookshop"],
	drink: ["cafe", "music"],
};

function region(code: string) {
	const groups: Record<string, string> = {
		coast: "ES PT IT GR HR ME MT CY AL FR TR SI",
		asia: "JP KR CN HK VN TH ID KH MY TW NP IN LK LA PH BT",
		latin: "MX CL BR CO AR PE GT EC UY BO CU CR PA DO PY HN NI SV VE",
		desert: "EG JO MA DZ TN IL SA OM QA AE IR UZ IN",
		canals: "NL GB AT BE CZ DE HU CH PL EE IE DK NO FI SE RO LV LT",
	};
	return (
		Object.keys(groups).find((k) => groups[k].split(" ").includes(code)) ??
		"metro"
	);
}

export function communityGuide([name, code, points]: Listing): Guide {
	const places: Guide["places"] = {};
	const community: NonNullable<Guide["community"]> = {};
	const pending = new Set(points);
	function assign(id: Activity, entry: Entry) {
		const [label, lat, lon, category, source] = entry;
		places[id] = [label, lat, lon];
		community[id] = { page: source || name, category: types[category] };
		pending.delete(entry);
	}
	for (const id of activities) {
		const pattern = matches[id];
		if (!pattern) continue;
		const entry = [...pending].find((p) => pattern.test(p[0]));
		if (entry) assign(id, entry);
	}
	for (const entry of [...pending]) {
		const id = slots[entry[3]].find((k) => !places[k]);
		if (id) assign(id, entry);
	}
	return {
		name,
		code,
		places,
		community,
		scene: region(code),
		listings: points.map(([label, lat, lon, category, source]) => ({
			point: [label, lat, lon],
			category: types[category],
			page: source || name,
		})),
		currency: code === "JP" ? "JPY" : code === "HU" ? "HUF" : "EUR",
	};
}
export function articleUrl(title: string) {
	return (
		"https://en.wikivoyage.org/wiki/" +
		encodeURIComponent(title.replaceAll(" ", "_"))
	);
}
