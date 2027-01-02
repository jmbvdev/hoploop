import { z } from "zod";

export const rating = z.number().int().min(1).max(5);
export const memoryLimit = 30;
const memory = z.strictObject({
	uid: z.uuid(),
	title: z.string().max(120),
	note: z.string().max(500),
	date: z.iso.date().or(z.literal("")),
	rating: rating.optional(),
});
export const journalSchema = z.strictObject({
	reflection: z.string().max(2000),
	memories: z
		.array(memory)
		.max(memoryLimit)
		.refine((rows) => new Set(rows.map((m) => m.uid)).size === rows.length),
});
export type Memory = z.infer<typeof memory>;

export function today(date = new Date()) {
	return [
		date.getFullYear(),
		String(date.getMonth() + 1).padStart(2, "0"),
		String(date.getDate()).padStart(2, "0"),
	].join("-");
}
