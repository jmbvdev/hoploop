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
export function read<T>(key: string, fallback: T): T {
	try {
		return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback;
	} catch {
		return fallback;
	}
}
export function write(key: string, data: unknown) {
	try {
		localStorage.setItem(key, JSON.stringify(data));
		return true;
	} catch {
		return false;
	}
}
export function download(data: unknown) {
	const url = URL.createObjectURL(
		new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
	);
	const link = document.createElement("a");
	link.href = url;
	link.download = "hoploop-budapest.json";
	link.click();
	setTimeout(() => URL.revokeObjectURL(url), 2000);
}
export const message = (e: unknown) =>
	e instanceof Error ? e.message : "Unable to continue.";
export const toggle = <T>(a: T[], v: T) =>
	a.includes(v) ? a.filter((x) => x !== v) : [...a, v];
