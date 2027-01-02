import { useEffect, useState } from "react";
import { distance } from "../../../domain/distance.ts";
import {
	complete,
	revise,
	route,
	undo,
} from "../../../domain/park-walk/adventure.ts";
import type { Id } from "../../../domain/park-walk/catalog.ts";
import { sequence } from "../../../domain/park-walk/plan.ts";
import { message } from "../../../shared/api.ts";
import { useLanguage } from "../../../shared/i18n/hooks/useLanguage.ts";
import type { JourneyProps } from "../types.ts";
import { journeyState } from "../utils/journeyState.ts";
export type ParkJourney = ReturnType<typeof useParkJourney>;
export function useParkJourney({ a: adventure, save, propose }: JourneyProps) {
	const { t } = useLanguage();

	const [day, setDay] = useState(0);
	const [chosen, setFocus] = useState<Id | null>(null);
	const [simple, setSimple] = useState(false);
	const [status, setStatus] = useState("");
	const state = journeyState(adventure, day, chosen);
	const { brief, order, place } = state;

	useEffect(() => () => window.speechSynthesis?.cancel(), []);
	function apply(change: Parameters<typeof revise>[2], reason: string) {
		try {
			const revised = revise(adventure, brief, change, reason);
			if (JSON.stringify(order) === JSON.stringify(sequence(route(revised))))
				throw Error("No better feasible change with these constraints.");
			propose(revised);
			setStatus("");
			window.scrollTo(0, 0);
		} catch (e) {
			setStatus(message(e));
		}
	}
	function manual(newOrder: Id[], reason: string) {
		apply({ order: order.map((d, i) => (i === day ? newOrder : d)) }, reason);
	}
	function move(i: number, by: number) {
		const list = [...order[day]];
		[list[i], list[i + by]] = [list[i + by], list[i]];
		manual(list, "Change visit order");
	}
	function finish(id: Id) {
		save(complete(adventure, id));
		setFocus(id);
		setStatus("Discovery saved to your journal.");
	}
	function locate() {
		if (!navigator.geolocation) {
			setStatus("Location unavailable. Complete manually.");
			return;
		}
		navigator.geolocation.getCurrentPosition(
			({ coords }) => {
				const metres = distance(place, {
					lat: coords.latitude,
					lon: coords.longitude,
				});
				setStatus(
					coords.accuracy <= 100 && metres <= 120
						? t("Near this stop. Confirm your visit manually.")
						: t(
								"Location is inconclusive. Manual check-in is always available.",
							),
				);
			},
			() => setStatus("Location unavailable. Complete manually."),
			{ timeout: 8000, maximumAge: 0 },
		);
	}

	function undoRevision() {
		try {
			save(undo(adventure));
			selectDay(0);
		} catch (e) {
			setStatus(message(e));
		}
	}
	function acceptRevision(revision: JourneyProps["a"]) {
		save(revision);
		propose(null);
		setFocus(null);
		setDay(0);
	}
	function selectDay(index: number) {
		setDay(index);
		setFocus(null);
	}
	return {
		...state,
		save,
		simple,
		setSimple,
		selectDay,
		setFocus,
		status,
		setStatus,
		apply,
		manual,
		move,
		finish,
		locate,
		undoRevision,
		acceptRevision,
	};
}
