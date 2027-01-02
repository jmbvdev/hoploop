import { publicDemo } from "../../../shared/api.ts";
import { useLanguage } from "../../../shared/i18n/hooks/useLanguage.ts";
import type { Language } from "../../../shared/i18n/language.ts";
import { Icon } from "../../../shared/ui/Icon/Icon.tsx";
import { LanguageSwitcher } from "../LanguageSwitcher/LanguageSwitcher.tsx";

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
	const { t } = useLanguage();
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
				<LanguageSwitcher change={change} />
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
