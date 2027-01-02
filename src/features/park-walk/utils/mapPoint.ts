import { type Id, places } from "../../../domain/park-walk/catalog.ts";
export function mapPoint(id: Id) {
	const place = places[id];
	return [
		62 +
			(place.lon - 19.07678) * 75000 +
			(id === "roof" ? -27 : id === "zoom" ? 29 : 0),
		58 + (47.51587 - place.lat) * 83000,
	];
}
