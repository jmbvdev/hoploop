import { useContext } from "react";
import { LanguageContext, translate } from "../language.ts";

export function useLanguage() {
	const language = useContext(LanguageContext);
	return { language, t: (text: string) => translate(language, text) };
}
