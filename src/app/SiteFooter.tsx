import { useRef } from "react";
import { useLanguage } from "../i18n/language.ts";
import { Modal } from "../ui/Modal.tsx";
import { Icon } from "../ui/Icon.tsx";
import { TravelLink } from "../ui/TravelLink.tsx";
import { publicDemo } from "./client.ts";
import "./footer.css";

const author = "Juan Manuel Blanco";
const email = "jmbv.dev@gmail.com";

export function SiteFooter({
	sample,
	recruit,
	clear,
}: {
	sample?: () => void;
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
				{sample && (
					<button type="button" onClick={sample}>
						<Icon name="play" />
						{t("Play sample")}
					</button>
				)}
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
			<Modal
				ref={settings}
				className="footerTools"
				aria-labelledby="settings-title"
			>
				<div className="row spread">
					<h2 id="settings-title">{t("Settings and privacy")}</h2>
					<button
						className="sheetClose"
						aria-label={t("Close")}
						type="button"
						onClick={() => settings.current?.close()}
					>
						<Icon name="close" />
					</button>
				</div>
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
								"This removes your trips, notes, progress and draft from this browser.",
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
								? "Your trips and notes stay in this browser. Clear saved trips to remove them."
								: "Your trips stay in this browser and on the local server. Delete your data from your account.",
						)}{" "}
						{t(
							"Streets loads the displayed area from OpenStreetMap. Opening Maps shares your search with Google. The Budapest guide uses Wikidata coordinates (CC0), checked on 30 December 2026. XP has no monetary value.",
						)}
					</p>
				</details>
			</Modal>
			<Modal ref={about} aria-labelledby="about-title">
				<div className="postcardSky">
					<img src="/hero0.webp" alt="" width="86" />
					<button
						type="button"
						className="sheetClose"
						aria-label={t("Close")}
						onClick={() => about.current?.close()}
					>
						<Icon name="close" />
					</button>
				</div>
				<div className="postcardCopy">
					<h2 id="about-title">{t("About Hoploop")}</h2>
					<p>
						{t(
							"I built Hoploop to answer the question I still had after saving a list of places. With my time and budget, what can I see and in what order?",
						)}
					</p>
					<p>
						{t(
							"I wanted planning to feel like the start of an adventure. Pick a traveler, follow the map at your own pace and keep the moments you loved in your journal.",
						)}
					</p>
					<strong>{author}</strong>
					<div className="contactLinks">
						<TravelLink href="https://www.linkedin.com/in/jmbv-dev">
							LinkedIn
						</TravelLink>
						<TravelLink href="https://github.com/jmbvdev">GitHub</TravelLink>
						<a href={"mailto:" + email}>
							<Icon name="mail" />
							{email}
						</a>
					</div>
				</div>
			</Modal>
		</footer>
	);
}
