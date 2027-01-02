import { useLanguage } from "../../../shared/i18n/hooks/useLanguage.ts";
import { type Language } from "../../../shared/i18n/language.ts";
import { Icon } from "../../../shared/ui/Icon/Icon.tsx";

export function LanguageSwitcher({
	change,
}: {
	change: (language: Language) => void;
}) {
	const { t, language } = useLanguage();
	return (
		<fieldset className="language" aria-label={t("Language")}>
			<Icon name="globe" />
			{(["es", "en"] as const).map((lang) => (
				<button
					type="button"
					key={lang}
					lang={lang}
					aria-label={lang === "es" ? "Español" : "English"}
					aria-pressed={lang === language}
					onClick={() => change(lang)}
				>
					{lang.toUpperCase()}
				</button>
			))}
		</fieldset>
	);
}
