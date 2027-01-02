import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import { Art } from "../../../../shared/city/Art/Art.tsx";
import {
	type Entry,
	type JournalEntries,
} from "../../hooks/useJournalEntries.ts";
import { Stars } from "../Stars/Stars.tsx";

export function JournalEntry({
	entry,
	extra,
	changeMemory,
	removing,
	confirm,
	remove,
}: {
	entry: Entry;
	extra: boolean;
	changeMemory: JournalEntries["changeMemory"];
	removing: string;
	confirm: (key: string) => void;
	remove: (key: string) => void;
}) {
	const { t } = useLanguage();
	return (
		<article className="journalEntry">
			<div className="entryIntro">
				<Art art={entry.art} />
				{extra ? (
					<label>
						{t("Place or experience")}
						<input
							id={entry.key}
							autoCapitalize="words"
							enterKeyHint="next"
							maxLength={120}
							value={entry.title}
							onChange={(e) =>
								changeMemory(entry.key, { title: e.target.value })
							}
						/>
					</label>
				) : (
					<div>
						<small>{entry.detail}</small>
						<h3>{entry.title}</h3>
					</div>
				)}
			</div>
			{extra && (
				<label>
					{t("Date of visit")}
					<input
						type="date"
						min="0001-01-01"
						max="9999-12-31"
						value={entry.detail}
						onChange={(e) => {
							if (e.target.validity.valid)
								changeMemory(entry.key, { date: e.target.value });
						}}
					/>
				</label>
			)}
			{entry.visited ? (
				<Stars entry={entry} />
			) : (
				<small>{t("Not visited yet")}</small>
			)}
			<label className="entryNote">
				{t("Private note")}
				<textarea
					maxLength={500}
					rows={3}
					value={entry.note}
					onChange={(e) => entry.change({ note: e.target.value })}
				/>
			</label>
			{extra &&
				(removing === entry.key ? (
					<div className="row">
						<button
							type="button"
							onClick={() => {
								remove(entry.key);
								confirm("");
							}}
						>
							{t("Delete permanently")}
						</button>
						<button type="button" onClick={() => confirm("")}>
							{t("Cancel")}
						</button>
					</div>
				) : (
					<button
						className="removeMemory"
						type="button"
						onClick={() => confirm(entry.key)}
					>
						{t("Remove memory")}
					</button>
				))}
		</article>
	);
}
