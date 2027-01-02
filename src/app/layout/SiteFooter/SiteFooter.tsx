import { useRef } from "react";
import { useLanguage } from "../../../shared/i18n/hooks/useLanguage.ts";
import { Icon } from "../../../shared/ui/Icon/Icon.tsx";
import { SettingsDialog } from "../SettingsDialog/SettingsDialog.tsx";
import { AboutDialog } from "../AboutDialog/AboutDialog.tsx";
import "./SiteFooter.css";

export function SiteFooter({
	recruit,
	clear,
}: {
	recruit: () => void;
	clear: () => void;
}) {
	const { t } = useLanguage();
	const settings = useRef<HTMLDialogElement>(null);
	const about = useRef<HTMLDialogElement>(null);
	return (
		<footer className="siteFooter">
			<div className="footerActions">
				<button
					type="button"
					aria-haspopup="dialog"
					onClick={() => about.current?.showModal()}
				>
					<Icon name="book" />
					{t("About Hoploop")}
				</button>
				<button
					type="button"
					className="settingsToggle"
					aria-label={t("Settings and privacy")}
					aria-haspopup="dialog"
					onClick={() => settings.current?.showModal()}
				>
					<Icon name="settings" />
				</button>
			</div>
			<SettingsDialog settings={settings} recruit={recruit} clear={clear} />
			<AboutDialog about={about} />
		</footer>
	);
}
