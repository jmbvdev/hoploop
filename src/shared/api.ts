export const publicDemo = import.meta.env.MODE === "demo";
export type Session = {
	space: string;
	name: string | null;
	credits: number;
	admin: boolean;
	premium: boolean;
	ai: boolean;
};
export async function post<T>(path: string, body: unknown = null): Promise<T> {
	if (publicDemo) throw Error("Server operations are disabled in this demo.");
	const response = await fetch(`/api/${path}`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(body),
		signal: AbortSignal.timeout(60000),
	});
	const result = await response.json();
	if (!response.ok)
		throw Object.assign(Error(result.error), { status: response.status });
	return result;
}
export const message = (e: unknown) =>
	e instanceof Error ? e.message : "Unable to continue.";
