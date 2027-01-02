import { lazy } from "react";

export const Journal = lazy(() =>
	import("../features/journal/components/Journal/Journal.tsx").then((m) => ({
		default: m.Journal,
	})),
);
export const Setup = lazy(() =>
	import("../features/park-walk/components/Setup/Setup.tsx").then((m) => ({
		default: m.Setup,
	})),
);
export const Journey = lazy(() =>
	import("../features/park-walk/components/Journey/Journey.tsx").then((m) => ({
		default: m.Journey,
	})),
);
export const Destination = lazy(() =>
	import("../features/planner/components/Destination/Destination.tsx").then(
		(m) => ({
			default: m.Destination,
		}),
	),
);
export const CityJourney = lazy(() =>
	import("../features/itinerary/components/CityJourney/CityJourney.tsx").then(
		(m) => ({
			default: m.CityJourney,
		}),
	),
);
