import { BackButton } from "../../../../shared/ui/BackButton/BackButton.tsx";
import { useState } from "react";
import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import { type Trip } from "../../../../domain/library.ts";
import { memoryLimit } from "../../../../domain/journal.ts";
import { JournalCover } from "../JournalCover/JournalCover.tsx";
import { JournalEntry } from "../JournalEntry/JournalEntry.tsx";
import { useJournalEntries } from "../../hooks/useJournalEntries.ts";
import { useJournalExport } from "../../hooks/useJournalExport.ts";
import "./Journal.css";

export function Journal({
	trip,
	back,
	save,
}: {
	trip: Trip;
	back: () => void;
	save: (trip: Trip) => void;
}) {
	const { t } = useLanguage();
	const [removing, confirm] = useState("");
	const model = useJournalEntries(trip, save);
	const { entries, extraCount, visitCount, add, changeMemory, remove } = model;
	const { exportState, download } = useJournalExport(trip, model);
	return (
		<section className="journalBook">
			<div className="row spread">
				<BackButton onClick={back} label="Back to itinerary" />
				<button
					type="button"
					onClick={download}
					disabled={exportState === "busy"}
				>
					{t(
						exportState === "busy" ? "Preparing PDF…" : "Download journal PDF",
					)}
				</button>
			</div>
			{exportState === "error" && (
				<p role="alert">
					{t(
						"The PDF could not be created. Your notes are still here. Try again.",
					)}
				</p>
			)}
			<JournalCover trip={trip} save={save} model={model} />
			<div className="row spread">
				<h2>{t("My experiences")}</h2>
				{extraCount < memoryLimit ? (
					<button className="primary" type="button" onClick={add}>
						+ {t("Add a memory")}
					</button>
				) : (
					<small>{t("You’ve added 30 extra memories.")}</small>
				)}
			</div>
			{!entries.length && (
				<p>
					{t(
						"Mark a stop as visited to rate it here, or add a memory of your own.",
					)}
				</p>
			)}
			{entries.map((entry, i) => (
				<JournalEntry
					key={entry.key}
					entry={entry}
					extra={i >= visitCount}
					changeMemory={changeMemory}
					removing={removing}
					confirm={confirm}
					remove={remove}
				/>
			))}
		</section>
	);
}
