import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import { Icon } from "../../../../shared/ui/Icon/Icon.tsx";
import type { useTripProgress } from "../../hooks/useTripProgress.ts";

type StopProgressProps = Pick<
	ReturnType<typeof useTripProgress>,
	"stop" | "update" | "next"
> & {
	journal: () => void;
	select: (index: number) => void;
	noteName?: string;
};
export function StopProgress({
	stop,
	update,
	next,
	select,
	journal,
	noteName,
}: StopProgressProps) {
	const { t } = useLanguage();
	return (
		<>
			<label>
				{t("Private note")}
				<textarea
					aria-describedby="journal-hint"
					name={noteName}
					rows={2}
					maxLength={500}
					value={stop.note}
					onChange={(e) => update({ note: e.target.value })}
				/>
			</label>
			<small id="journal-hint">
				{t(
					"Keep this moment. At the end of your trip, download your notes, memories and ratings as a private PDF journal.",
				)}
			</small>
			{stop.done ? (
				<div className="row">
					<strong role="status">✓ {t("Visited")} +25 XP</strong>
					<button
						type="button"
						onClick={() => (next < 0 ? journal() : select(next))}
					>
						{t(next < 0 ? "Read my journal" : "Next stop")}
					</button>
				</div>
			) : (
				<button
					className="primary"
					type="button"
					onClick={() => update({ done: true })}
				>
					{t("Mark visited")} <Icon name="check" />
				</button>
			)}
		</>
	);
}
