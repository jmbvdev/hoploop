import account from "./account.es.json";
import { createContext } from "react";
import translations from "./es.json";
export type Language = "es" | "en";
export const LanguageContext = createContext<Language>("es");
const dictionary: Record<string, string> =
	import.meta.env.MODE === "demo"
		? translations
		: { ...translations, ...account };
export function translate(language: Language, text: string): string {
	if (language === "es") {
		if (Object.hasOwn(dictionary, text)) return dictionary[text];
		for (const action of [
			"Add",
			"Skip",
			"Swap for",
			"Saved only on this device.",
		]) {
			if (text.startsWith(action + " "))
				return (
					dictionary[action] +
					" " +
					translate(language, text.slice(action.length + 1))
				);
		}
	}
	return text;
}
