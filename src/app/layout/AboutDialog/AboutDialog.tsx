import { useLanguage } from "../../../shared/i18n/hooks/useLanguage.ts";
import { Modal } from "../../../shared/ui/Modal/Modal.tsx";
import { Icon } from "../../../shared/ui/Icon/Icon.tsx";
import { TravelLink } from "../../../shared/ui/TravelLink/TravelLink.tsx";
import { type RefObject } from "react";
import { PostcardHeader } from "../PostcardHeader/PostcardHeader.tsx";

const author = "Juan Manuel Blanco";
const email = "jmbv.dev@gmail.com";

export function AboutDialog({
	about,
}: {
	about: RefObject<HTMLDialogElement | null>;
}) {
	const { t } = useLanguage();
	return (
		<Modal ref={about} aria-labelledby="about-title">
			<PostcardHeader hero="explorer" onClose={() => about.current?.close()} />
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
	);
}
