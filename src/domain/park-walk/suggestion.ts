import { z } from "zod";
import { classes } from "./catalog.ts";
const suggestion = z.strictObject({
	city: z.literal("Budapest").nullable(),
	start: z.iso.date().nullable(),
	end: z.iso.date().nullable(),
	people: z.number().int().min(1).max(20).nullable(),
	budget: z.number().min(0).max(1000000).nullable(),
	currency: z.enum(["EUR", "HUF"]).nullable(),
	pace: z.enum(["Relaxed", "Balanced", "Active"]).nullable(),
	interests: z.array(z.enum(classes)).max(8),
});
export type Suggestion = z.infer<typeof suggestion>;
export function decode(text: string): Suggestion {
	return suggestion.parse(JSON.parse(text));
}
