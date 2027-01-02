import { clock } from "../../../domain/clock.ts";
import { places } from "../../../domain/park-walk/catalog.ts";
import type { Plan } from "../../../domain/park-walk/plan.ts";
export function routeExport(plan: Plan) {
	return plan.map((day) => ({
		date: day.date,
		stops: day.stops.map((stop) => ({
			name: places[stop.id].name,
			time: clock(stop.start),
			source: places[stop.id].source,
		})),
	}));
}
