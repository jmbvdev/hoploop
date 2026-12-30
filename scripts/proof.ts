import { interpret } from "../src/travel/ai.ts";
import { sample, clock } from "../src/travel/brief.ts";
import { plan, total } from "../src/travel/plan.ts";
const start = performance.now();
const { draft, usage } = await interpret(
	"Somos dos en Budapest del 14 al 15 de enero de 2027, con 18000 HUF para actividades en total. Ritmo relajado, arquitectura y museos.",
);
console.log({ draft, usage, ms: Math.round(performance.now() - start) });
// Synthetic traveler explicitly confirms fields and supplies missing constraints.
const confirmed = {
	...sample,
	start: "2027-01-14",
	end: "2027-01-15",
	people: 2,
	party: "Friends" as const,
	budget: 18000,
	currency: "HUF" as const,
	pace: "Relaxed" as const,
	reserves: { ...sample.reserves, Food: null },
	interests: draft.interests,
};
const trip = plan(confirmed);
for (const day of trip)
	console.log(
		day.date,
		day.stops.map((s) => clock(s.start) + " " + s.id),
	);
console.log("Planned group HUF", total(trip));
