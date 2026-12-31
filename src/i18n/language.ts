import { createContext, useContext } from "react";
import translations from "./es.json";
export type Language = "es" | "en";
export const LanguageContext = createContext<Language>("es");
const dictionary: Record<string, string> = translations;
export function translate(language: Language, text: string) {
	return language === "es" && Object.hasOwn(dictionary, text)
		? dictionary[text]
		: text;
}
export function useLanguage() {
	const language = useContext(LanguageContext);
	return { language, t: (text: string) => translate(language, text) };
}
