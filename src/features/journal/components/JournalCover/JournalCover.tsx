import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import type { Trip } from "../../../../domain/library.ts";
import { Art } from "../../../../shared/city/Art/Art.tsx";
import { Scene } from "../../../../shared/city/Scene/Scene.tsx";
import type { JournalEntries } from "../../hooks/useJournalEntries.ts";

const prompts = [
	{ art: "view", question: "Which view made you stop?" },
	{ art: "taste", question: "What would you order again?" },
	{ art: "compass", question: "What did you find by chance?" },
];

export function JournalCover({
	trip,
	save,
	model,
}: {
	trip: Trip;
	save: (trip: Trip) => void;
	model: JournalEntries;
}) {
	const { t } = useLanguage();
	const world = "stops" in trip;
	const { city, guide, journal, ratingCount, mean } = model;
	return (
		<div className="journalCover">
			<Scene
				role={world ? trip.role : "Explorer"}
				title={city}
				scene={world ? guide?.scene : "budapest"}
			/>
			<div>
				<h1>{t("Travel journal")}</h1>
				<p aria-live="polite">
					{t("Experiences rated")} · {ratingCount} {mean && <b>★ {mean}/5</b>}
				</p>
				<label>
					{t("What will you remember most?")}
					<textarea
						rows={3}
						maxLength={2000}
						value={journal.reflection}
						onChange={(e) =>
							save({
								...trip,
								journal: { ...journal, reflection: e.target.value },
							})
						}
					/>
				</label>
			</div>
			<ul className="journalPrompts" aria-label={t("Ideas for your journal")}>
				{prompts.map(({ art, question }) => (
					<li key={art}>
						<Art art={art} />
						<span>{t(question)}</span>
					</li>
				))}
			</ul>
		</div>
	);
}
