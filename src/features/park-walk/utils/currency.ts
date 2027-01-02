import type { Brief } from "../../../domain/park-walk/brief.ts";
export function currencyFactor(currency: string) {
	return currency === "EUR" ? 100 : 1;
}
export function cash(amount: number, brief: Brief, language = "en") {
	return new Intl.NumberFormat(language === "es" ? "es-ES" : "en-GB", {
		style: "currency",
		currency: brief.currency,
		maximumFractionDigits: brief.currency === "EUR" ? 2 : 0,
	}).format(amount / currencyFactor(brief.currency));
}
