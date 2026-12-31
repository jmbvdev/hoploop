import { journalSchema, rating } from "../travel/journal.ts";
import { z } from "zod";

// ISO 3166-1 alpha-2, plus Kosovo. Persist codes so names can change with the UI.
export const countries = `AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ
BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ
CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ
DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR
GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY
HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT
JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY
MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ
NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY
QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ
TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ
VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW`.split(/\s+/);

export const roles = ["Explorer", "Crafter", "Hermit", "Custom"] as const;
export type Role = (typeof roles)[number];
export const activities = [
	"landmark",
	"market",
	"view",
	"craft",
	"art",
	"garden",
	"cafe",
	"trail",
	"museum",
	"food",
	"photo",
	"bookshop",
	"square",
	"streetFood",
	"bakery",
	"sunset",
	"oldTown",
	"history",
	"arcade",
	"theater",
	"music",
] as const;
export type Activity = (typeof activities)[number];
export const routes = {
	"City highlights": ["square", "landmark", "view"],
	"Crafts and flavors": ["market", "craft", "food"],
	"Slow travel": ["oldTown", "garden", "cafe"],
	"Food tour": ["market", "streetFood", "food", "bakery"],
	"Photo walk": ["art", "photo", "view", "sunset"],
	"A walk through history": ["oldTown", "museum", "history"],
	"Games and live music": ["arcade", "theater", "music"],
	"Mix your own": ["photo", "food", "view"],
} satisfies Record<string, Activity[]>;
export type Theme = keyof typeof routes;
export const defaults: Record<Role, Theme> = {
	Explorer: "City highlights",
	Crafter: "Crafts and flavors",
	Hermit: "Slow travel",
	Custom: "Mix your own",
};

const worldSchema = z
	.strictObject({
		uid: z.uuid(),
		journal: journalSchema.optional(),
		discoveries: z.array(z.number().int().positive()).max(32).optional(),
		country: z.enum(countries).or(z.literal("")),
		city: z.string().max(80),
		day: z
			.strictObject({
				days: z.number().int().min(1).max(7).optional(),
				theme: z.enum(Object.keys(routes) as Theme[]),
				budget: z.number().int().min(0).max(99999999).nullable(),
				people: z.number().int().min(1).max(12),
				hours: z.union([z.literal(3), z.literal(6), z.literal(9)]),
				start: z.number().int().min(8).max(14),
			})
			.optional(),
		role: z.enum(roles),
		name: z.string().max(32),
		stops: z
			.array(
				z.strictObject({
					activity: z.enum(activities),
					dayIndex: z.number().int().min(0).max(6).optional(),
					place: z.string().max(120),
					plannedPlace: z.string().max(256).optional(),
					note: z.string().max(500),
					done: z.boolean(),
					rating: rating.optional(),
				}),
			)
			.min(1)
			.max(activities.length),
	})
	.refine((t) => t.city.trim() || (!t.day && t.country))
	.refine((t) => {
		const days = t.day?.days ?? 1;
		const indices = t.stops.map((s) => s.dayIndex ?? 0);
		return (
			indices.every((d, i) => d < days && (!i || d >= indices[i - 1])) &&
			new Set(indices).size === days &&
			t.stops.every((s) => !s.rating || s.done)
		);
	})
	.refine(
		(t) => new Set(t.stops.map((s) => s.activity)).size === t.stops.length,
	);
export type WorldTrip = z.infer<typeof worldSchema>;
export function parseWorld(data: unknown, previous?: WorldTrip) {
	const trip = worldSchema.parse(data);
	if (
		previous &&
		(previous.country !== trip.country ||
			previous.city !== trip.city ||
			JSON.stringify(previous.day) !== JSON.stringify(trip.day) ||
			previous.stops.some(
				(s) =>
					s.done &&
					!trip.stops.some(
						(n) =>
							n.activity === s.activity &&
							n.done &&
							n.place === s.place &&
							n.plannedPlace === s.plannedPlace &&
							n.dayIndex === s.dayIndex,
					),
			))
	)
		throw Error("Completion conflict");
	return trip;
}

export function countryName(code: string, language: string) {
	return new Intl.DisplayNames([language], { type: "region" }).of(code) ?? code;
}
export function destination(trip: WorldTrip, language: string) {
	if (trip.day) return trip.city;
	return [trip.city, countryName(trip.country, language)]
		.filter(Boolean)
		.join(", ");
}
export function searchUrl(trip: WorldTrip, query: string, language: string) {
	return (
		"https://www.google.com/maps/search/?api=1&query=" +
		encodeURIComponent(query + ", " + destination(trip, language))
	);
}
