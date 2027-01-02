export const toggle = <T>(a: T[], v: T) =>
	a.includes(v) ? a.filter((x) => x !== v) : [...a, v];
