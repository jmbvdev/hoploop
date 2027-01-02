import { useRef } from "react";
import { useLanguage } from "../../shared/i18n/language.ts";
import { Modal } from "../../shared/ui/Modal.tsx";
import { Icon } from "../../shared/ui/Icon.tsx";
import { TravelLink } from "../../shared/ui/TravelLink.tsx";
import { publicDemo } from "../../shared/api.ts";
import "./footer.css";

const author = "Juan Manuel Blanco";
const email = "jmbv.dev@gmail.com";

function PostcardHeader({
	hero,
	onClose,
}: {
	hero: "explorer" | "hermit";
	onClose: () => void;
}) {
	const { t } = useLanguage();
	return (
		<div className="postcardSky">
			<img
				src={hero === "explorer" ? "/hero0.webp" : "/hero2.webp"}
				alt=""
				width="86"
			/>
			<button
				type="button"
				className="sheetClose"
				aria-label={t("Close")}
				onClick={onClose}
			>
				<Icon name="close" />
			</button>
		</div>
	);
}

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
			<Modal
				ref={settings}
				className="footerTools"
				aria-labelledby="settings-title"
			>
				<PostcardHeader
					hero="hermit"
					onClose={() => settings.current?.close()}
				/>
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
			<Modal ref={about} aria-labelledby="about-title">
				<PostcardHeader
					hero="explorer"
					onClose={() => about.current?.close()}
				/>
				<div className="postcardCopy">
					<h2 id="about-title">{t("About Hoploop")}</h2>
					<p>
						{t(
							"I built Hoploop because I wanted every trip to feel like an adventure. I was looking for a way to plan around my interests, time and budget without spending hours on research.",
						)}
					</p>
					<p>
						{t(
							"Once I got there, I wanted to learn the little stories behind each place, follow local tips and keep a journal of everything that happened along the way.",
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
