import {
	type Adventure,
	awards,
	current,
	route,
} from "../../../domain/park-walk/adventure.ts";
import { type Id, ids, places } from "../../../domain/park-walk/catalog.ts";
import { keys, sequence } from "../../../domain/park-walk/plan.ts";

export function journeyState(
	adventure: Adventure,
	day: number,
	chosen: Id | null,
) {
	const brief = current(adventure).brief,
		plan = route(adventure);
	const chapter = plan[day] ?? plan[0],
		order = sequence(plan),
		all = keys(plan),
		next = chapter.stops.find((s) => !adventure.done.includes(s.id))?.id;
	const focus = chosen ?? next ?? chapter.stops[0].id,
		place = places[focus],
		index = chapter.stops.findIndex((s) => s.id === focus);
	const locked = [...adventure.done, ...adventure.locked],
		remaining = ids.filter(
			(id) => !all.includes(id) && !brief.avoid.includes(id),
		);
	const earned = awards(adventure);

	return {
		adventure,
		brief,
		plan,
		day,
		chapter,
		order,
		all,
		next,
		focus,
		place,
		index,
		locked,
		remaining,
		earned,
	};
}
