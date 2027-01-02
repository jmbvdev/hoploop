import { publicDemo } from "../../shared/api.ts";
import { useLanguage, type Language } from "../../shared/i18n/language.ts";
import { Icon } from "../../shared/ui/Icon.tsx";

type SiteHeaderProps = {
	accountName?: string | null;
	change: (language: Language) => void;
	onHome: () => void;
	onAccount: () => void;
	onLibrary: () => void;
};

export function SiteHeader({
	accountName,
	change,
	onHome,
	onAccount,
	onLibrary,
}: SiteHeaderProps) {
	const { t, language } = useLanguage();
	return (
		<header>
			<button type="button" className="brand" onClick={onHome}>
				<img src="/mark.svg" height="42" width="42" alt="" />
				hoploop
			</button>
			<nav className="row">
				<button
					type="button"
					aria-label={t("My trips")}
					title={t("My trips")}
					onClick={onLibrary}
				>
					<Icon name="book" />
					<span>{t("My trips")}</span>
				</button>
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
				{!publicDemo && (
					<button
						type="button"
						className="account"
						aria-label={accountName ?? t("Sign in")}
						title={accountName ?? t("Sign in")}
						onClick={onAccount}
					>
						<Icon name="user" />
						<span>{accountName ?? t("Sign in")}</span>
					</button>
				)}
			</nav>
		</header>
	);
}
