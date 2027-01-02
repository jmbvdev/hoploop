import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import { type Entry } from "../../hooks/useJournalEntries.ts";

export function Stars({ entry }: { entry: Entry }) {
	const { t } = useLanguage();
	return (
		<fieldset
			className="scores"
			aria-label={[t("Rate this experience"), entry.title].join(" ")}
		>
			{[1, 2, 3, 4, 5].map((n) => (
				<button
					type="button"
					key={n}
					className={n <= (entry.rating ?? 0) ? "gold" : ""}
					aria-label={n + " " + t("out of 5")}
					aria-pressed={entry.rating === n}
					onClick={() => entry.change({ rating: n })}
				>
					★
				</button>
			))}
			{entry.rating && (
				<button
					type="button"
					className="resetScore"
					aria-label={t("Clear rating")}
					onClick={() => entry.change({ rating: undefined })}
				>
					<span aria-hidden="true">×</span>
					<span className="resetLabel">{t("Clear rating")}</span>
				</button>
			)}
		</fieldset>
	);
}
