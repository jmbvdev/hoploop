import { z } from "zod";
import { classes, ids, exchange } from "./catalog.ts";
export const id = z.enum(ids);
const selection = z
	.array(id)
	.max(ids.length)
	.refine((a) => a.length === new Set(a).size);
export const money = z.number().int().min(0).max(100_000_000);
export const minute = z.number().int().min(360).max(1320);
export const categories = [
	"Activities",
	"Food",
	"Transport",
	"Accommodation",
	"Flights",
] as const;
export const briefSchema = z
	.strictObject({
		city: z.literal("Budapest"),
		start: z.iso.date(),
		end: z.iso.date(),
		arrival: minute,
		departure: minute,
		from: minute,
		to: minute,
		origin: id,
		party: z.enum(["Solo", "Couple", "Friends", "Family", "Custom"]),
		people: z.number().int().min(1).max(20),
		primary: z.enum(classes),
		interests: z.array(z.enum(classes)).max(8),
		pace: z.enum(["Relaxed", "Balanced", "Active"]),
		currency: z.enum(["EUR", "HUF"]),
		budget: money,
		perPerson: z.boolean(),
		reserves: z.strictObject({
			Food: money.nullable(),
			Transport: money.nullable(),
			Accommodation: money.nullable(),
			Flights: money.nullable(),
		}),
		paid: z.array(z.enum(["Accommodation", "Flights"])).max(2),
		includeTickets: z.boolean(),
		must: selection,
		avoid: selection,
		walking: z.enum(["Walk", "Short legs", "Transit", "Step-free"]),
		notes: z.string().max(400),
		avatar: z.number().int().min(0).max(7).nullable(),
		presentation: z.string().max(40),
	})
	.superRefine((b, c) => {
		const issue = (message: string) => c.addIssue({ code: "custom", message });
		const days = (Date.parse(b.end) - Date.parse(b.start)) / 86400000 + 1;
		if (days < 1 || days > 2)
			issue("Choose one or two consecutive days for this park route.");
		if (
			b.from >= b.to ||
			Math.max(b.arrival, b.from) >= b.to ||
			Math.min(b.departure, b.to) <= b.from ||
			(days === 1 && b.arrival >= b.departure)
		)
			issue("Check arrival, daily hours and departure.");
		if (
			(b.party === "Solo" && b.people !== 1) ||
			(b.party !== "Solo" && b.people < 2) ||
			(b.party === "Couple" && b.people !== 2)
		)
			issue("Check the party size.");
		if (b.must.some((p) => b.avoid.includes(p)))
			issue("A stop cannot be both required and excluded.");
		if (b.walking === "Transit" || b.walking === "Step-free")
			issue(
				"Transit and step-free routes are unverified here. We cannot safely schedule this preference.",
			);
		if (b.paid.some((k) => b.reserves[k] !== null))
			issue("Remove prepaid items from your reserves.");
		if (available(b) < 0) issue("The expense reserves exceed your budget.");
	});
export type Brief = z.infer<typeof briefSchema>;
export function available(
	b: Pick<Brief, "budget" | "reserves" | "perPerson" | "people">,
) {
	return (
		(b.budget -
			Object.values(b.reserves).reduce<number>((sum, n) => sum + (n ?? 0), 0)) *
		(b.perPerson ? b.people : 1)
	);
}
export function ticket(huf: number, b: Brief) {
	const group = huf * b.people;
	return b.currency === "HUF"
		? group
		: Math.ceil((group * 10000) / exchange.hundredths);
}
export const sample: Brief = {
	city: "Budapest",
	start: "2027-01-15",
	end: "2027-01-15",
	arrival: 570,
	departure: 1020,
	from: 570,
	to: 1020,
	origin: "heroes",
	party: "Solo",
	people: 1,
	primary: "Architect",
	interests: ["Culture Seeker", "Shutterbug"],
	pace: "Balanced",
	currency: "EUR",
	budget: 3500,
	perPerson: false,
	reserves: { Food: 900, Transport: null, Flights: null, Accommodation: null },
	paid: [],
	includeTickets: true,
	must: ["heroes", "zoom"],
	avoid: [],
	walking: "Walk",
	notes: "",
	avatar: 1,
	presentation: "",
};
export const clock = (minute: number) =>
	String(Math.floor(minute / 60)).padStart(2, "0") +
	":" +
	String(minute % 60).padStart(2, "0");
