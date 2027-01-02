import { useEffect, useState } from "react";
import { type Language } from "../../shared/i18n/language.ts";
import { read, write } from "../../shared/storage.ts";

export function useAppLanguage() {
	const [language, change] = useState<Language>(() =>
		read("hop.language", navigator.language.startsWith("es") ? "es" : "en"),
	);
	useEffect(() => {
		document.documentElement.lang = language;
		document.title =
			language === "es"
				? "Hoploop · Aventuras de viaje"
				: "Hoploop · Travel adventures";
		write("hop.language", language);
	}, [language]);
	return { language, change };
}
