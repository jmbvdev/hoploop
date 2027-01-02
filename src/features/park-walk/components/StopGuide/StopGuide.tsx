import { places } from "../../../../domain/park-walk/catalog.ts";
import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import type { ParkJourney } from "../../hooks/useParkJourney.ts";
import { ListenButton } from "../ListenButton/ListenButton.tsx";
import { VenueLinks } from "../VenueLinks/VenueLinks.tsx";

type StopGuideProps = {
	journey: Pick<
		ParkJourney,
		| "index"
		| "place"
		| "brief"
		| "simple"
		| "adventure"
		| "focus"
		| "setStatus"
		| "finish"
		| "locate"
		| "save"
		| "locked"
		| "apply"
		| "remaining"
		| "manual"
		| "order"
		| "day"
	>;
};
export function StopGuide({ journey }: StopGuideProps) {
	const {
		index,
		place,
		brief,
		simple,
		adventure,
		focus,
		setStatus,
		finish,
		locate,
		save,
		locked,
		apply,
		remaining,
		manual,
		order,
		day,
	} = journey;
	const { t } = useLanguage();
	return (
		<article className="paper guide">
			<div className="eyebrow">
				{index < 0 ? t("Nearby") : `${t("Stop")} ${index + 1}`} ·{" "}
				{place.indoor ? t("Indoor") : t("Outdoor")}
			</div>
			<h2>{t(place.name)}</h2>
			<p>
				{t(place.hours)} ·{" "}
				{place.huf
					? `${place.huf} ${t("HUF each")}`
					: t("No admission planned")}
			</p>
			<VenueLinks place={place} />
			{!simple && (
				<p>
					{place.tags.includes(brief.primary)
						? `${t("A match for your class.")} `
						: ""}
					{t("Optional ·")} {t(place.challenge)}
				</p>
			)}
			{adventure.done.includes(focus) ? (
				<div className="callout">
					<strong>{t("Discovery unlocked")}</strong>
					<p>{t(place.fact)}</p>
					{window.speechSynthesis && (
						<ListenButton fact={place.fact} onError={setStatus} />
					)}
				</div>
			) : (
				index >= 0 && (
					<div className="row">
						<button
							className="primary"
							type="button"
							onClick={() => finish(focus)}
						>
							{t("Mark visited")}
						</button>
						<button type="button" onClick={locate}>
							{t("Check location once")}
						</button>
					</div>
				)
			)}
			{index >= 0 && (
				<>
					<label>
						{t("Private note")}
						<textarea
							aria-describedby="journal-hint"
							name="note"
							maxLength={500}
							value={adventure.notes[focus] ?? ""}
							onChange={(e) =>
								save({
									...adventure,
									notes: { ...adventure.notes, [focus]: e.target.value },
								})
							}
						/>
					</label>
					<small id="journal-hint">
						{t(
							"Keep this moment. At the end of your trip, download your notes, memories and ratings as a private PDF journal.",
						)}
					</small>
					{!locked.includes(focus) && (
						<details>
							<summary>{t("Replace this stop")}</summary>
							<button
								type="button"
								onClick={() =>
									apply(
										{ closed: [focus] },
										"Closure · find another feasible route",
									)
								}
							>
								{t("Venue closed")}
							</button>
							{remaining.map((id) => (
								<button
									type="button"
									key={id}
									onClick={() =>
										manual(
											order[day].map((i) => (i === focus ? id : i)),
											`Swap for ${places[id].name}`,
										)
									}
								>
									{t(places[id].name)}
								</button>
							))}
						</details>
					)}
				</>
			)}
		</article>
	);
}
