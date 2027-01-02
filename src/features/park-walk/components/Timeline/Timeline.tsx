import { clock } from "../../../../domain/clock.ts";
import { places } from "../../../../domain/park-walk/catalog.ts";
import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import type { ParkJourney } from "../../hooks/useParkJourney.ts";
import { cash } from "../../utils/currency.ts";
import { toggle } from "../../utils/toggle.ts";

type TimelineProps = {
	journey: Pick<
		ParkJourney,
		| "simple"
		| "day"
		| "chapter"
		| "focus"
		| "setFocus"
		| "adventure"
		| "brief"
		| "save"
		| "locked"
		| "move"
		| "manual"
		| "order"
		| "remaining"
	>;
};
export function Timeline({ journey }: TimelineProps) {
	const {
		simple,
		day,
		chapter,
		focus,
		setFocus,
		adventure,
		brief,
		save,
		locked,
		move,
		manual,
		order,
		remaining,
	} = journey;
	const { t, language } = useLanguage();
	return (
		<div className="timeline">
			<h2>{simple ? t("Stops") : `${t("Chapter")} ${day + 1}`}</h2>
			{chapter.stops.map((s, i) => (
				<article key={s.id} className={s.id === focus ? "selected" : ""}>
					<small>
						{s.walk} {t("min walk · ~")}
						{s.metres} m{" "}
						{s.breakMinutes > 0 &&
							" · " +
								s.breakMinutes +
								" min " +
								(s.breakMinutes >= 40 ? t("meal & rest") : t("buffer"))}
					</small>
					<button
						type="button"
						className="stop"
						aria-pressed={s.id === focus}
						onClick={() => setFocus(s.id)}
					>
						<b>{adventure.done.includes(s.id) ? "✓" : i + 1}</b>
						<span>
							{t(places[s.id].name)}
							<small>
								{clock(s.start)}–{clock(s.end)} ·{" "}
								{cash(s.cost, brief, language)}{" "}
								{adventure.locked.includes(s.id) && ` · ${t("locked")}`}
							</small>
						</span>
					</button>
					<div className="row mini">
						<button
							type="button"
							disabled={adventure.done.includes(s.id)}
							onClick={() =>
								save({ ...adventure, locked: toggle(adventure.locked, s.id) })
							}
						>
							{adventure.locked.includes(s.id) ? t("Unlock") : t("Lock")}
						</button>
						<button
							type="button"
							disabled={locked.includes(s.id) || !i}
							aria-label={`${t("Move earlier")} ${t(places[s.id].name)}`}
							onClick={() => move(i, -1)}
						>
							↑
						</button>
						<button
							type="button"
							disabled={locked.includes(s.id) || i === chapter.stops.length - 1}
							aria-label={`${t("Move later")} ${t(places[s.id].name)}`}
							onClick={() => move(i, 1)}
						>
							↓
						</button>
						<button
							type="button"
							disabled={locked.includes(s.id) || brief.must.includes(s.id)}
							onClick={() =>
								manual(
									order[day].filter((id) => id !== s.id),
									`Skip ${places[s.id].name}`,
								)
							}
						>
							{t("Skip")}
						</button>
					</div>
				</article>
			))}
			<details>
				<summary>
					{t("Side quests ·")} {remaining.length}
				</summary>
				{remaining.map((id) => (
					<div className="row" key={id}>
						<button type="button" onClick={() => setFocus(id)}>
							{t(places[id].name)}
						</button>
						<button
							type="button"
							onClick={() =>
								manual([...order[day], id], `Add ${places[id].name}`)
							}
						>
							{t("Add")}
						</button>
					</div>
				))}
			</details>
		</div>
	);
}
