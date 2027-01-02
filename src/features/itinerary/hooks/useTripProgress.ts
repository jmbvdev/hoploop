import { useState } from "react";
import type { WorldTrip } from "../../../domain/city/trip.ts";

type Stop = WorldTrip["stops"][number];

export function useTripProgress(
	trip: WorldTrip,
	save: (trip: WorldTrip) => void,
) {
	const { stops } = trip;
	const next = stops.findIndex((stop) => !stop.done);
	const count = stops.filter((stop) => stop.done).length;
	const [index, pick] = useState(Math.max(0, next));

	function update(patch: Partial<Stop>) {
		save({
			...trip,
			stops: stops.map((stop, i) =>
				i === index ? { ...stop, ...patch } : stop,
			),
		});
	}

	return { index, pick, stop: stops[index], count, next, update };
}
