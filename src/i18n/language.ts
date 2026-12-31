import account from "./account.es.json";
import { createContext, useContext } from "react";
import translations from "./es.json";
export type Language = "es" | "en";
export const LanguageContext = createContext<Language>("es");
const dictionary: Record<string, string> =
	import.meta.env.MODE === "demo"
		? translations
		: { ...translations, ...account };
export function translate(language: Language, text: string): string {
	if (language === "es") {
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
	return language === "es" && Object.hasOwn(dictionary, text)
		? dictionary[text]
		: text;
}
export function useLanguage() {
	const language = useContext(LanguageContext);
	return { language, t: (text: string) => translate(language, text) };
}
