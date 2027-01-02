import { useLanguage } from "../../../shared/i18n/hooks/useLanguage.ts";
import { Modal } from "../../../shared/ui/Modal/Modal.tsx";
import { Icon } from "../../../shared/ui/Icon/Icon.tsx";
import { publicDemo } from "../../../shared/api.ts";
import type { RefObject } from "react";
import { PostcardHeader } from "../PostcardHeader/PostcardHeader.tsx";

export function SettingsDialog({
	settings,
	recruit,
	clear,
}: {
	settings: RefObject<HTMLDialogElement | null>;
	recruit: () => void;
	clear: () => void;
}) {
	const { t } = useLanguage();
	return (
		<Modal
			ref={settings}
			className="footerTools"
			aria-labelledby="settings-title"
		>
			<PostcardHeader hero="hermit" onClose={() => settings.current?.close()} />
			<div className="settingsCopy">
				<h2 id="settings-title">{t("Settings and privacy")}</h2>
				{!publicDemo && (
					<button
						type="button"
						onClick={() => {
							settings.current?.close();
							recruit();
						}}
					>
						{t("Are you a recruiter? Request private demo access")}
					</button>
				)}
				{publicDemo && (
					<details>
						<summary>
							{t("Clear saved trips")}
							<Icon name="plus" />
						</summary>
						<p>
							{t(
								"This will permanently delete your trips, notes, progress and draft from this browser.",
							)}
						</p>
						<button
							className="erase"
							type="button"
							onClick={() => {
								clear();
								location.reload();
							}}
						>
							{t("Delete all demo data")}
						</button>
					</details>
				)}
				<details>
					<summary>
						{t("Privacy & sources")}
						<Icon name="plus" />
					</summary>
					<p>
						{t(
							publicDemo
								? "This browser stores your trips and notes. Select Clear saved trips to delete them."
								: "Your trips stay in this browser and on the local server. Delete your data from your account.",
						)}{" "}
						{t(
							"Streets loads the displayed area from OpenStreetMap. Opening Maps shares your search with Google. The Budapest guide uses Wikidata coordinates (CC0), checked on 30 December 2026. XP has no monetary value.",
						)}
					</p>
				</details>
			</div>
		</Modal>
	);
}
