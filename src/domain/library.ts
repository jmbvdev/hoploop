import { type WorldTrip, parseWorld } from "./city/trip.ts";
import {
	type Adventure,
	validateSave,
	mergeOffline,
} from "./park-walk/adventure.ts";

export type Trip = Adventure | WorldTrip;

export function parseTrip(data: unknown, previous?: Trip): Trip {
	const world = !!data && typeof data === "object" && "country" in data;
	if (previous && world !== "country" in previous)
		throw Error("Trip type conflict");
	return world
		? parseWorld(data, previous as WorldTrip | undefined)
		: validateSave(data, previous as Adventure | undefined);
}

export function reconcile(local: Trip, remote: Trip): Trip {
	if ("history" in local && "history" in remote)
		return mergeOffline(local, remote);
	if ("stops" in local && "stops" in remote) {
		const snapshot = (t: WorldTrip) =>
			JSON.stringify({
				...t,
				stops: t.stops.map((s) => ({ ...s, done: false })),
			});
		if (snapshot(local) === snapshot(remote))
			return {
				...remote,
				stops: remote.stops.map((s, i) => ({
					...s,
					done: s.done || local.stops[i].done,
				})),
			};
	}
	throw Error("Conflicting edits");
}
