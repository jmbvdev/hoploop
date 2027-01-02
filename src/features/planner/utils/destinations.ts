export function normalize(value: string) {
	return value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").trim();
}
export const aliases: Record<string, string[]> = {
	Lisbon: ["Lisboa"],
	Kyoto: ["Kioto", "京都"],
	Paris: ["París"],
};
