import { checked, places } from "../../../../domain/park-walk/catalog.ts";
import { total } from "../../../../domain/park-walk/plan.ts";
import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import { Portrait } from "../../../../shared/ui/Portrait/Portrait.tsx";
import type { ParkJourney } from "../../hooks/useParkJourney.ts";
import { cash } from "../../utils/currency.ts";

type JourneyHeaderProps = {
	journey: Pick<
		ParkJourney,
		| "simple"
		| "setSimple"
		| "brief"
		| "adventure"
		| "all"
		| "earned"
		| "plan"
		| "selectDay"
		| "next"
		| "chapter"
		| "day"
	>;
	journal: () => void;
};
export function JourneyHeader({ journey, journal }: JourneyHeaderProps) {
	const {
		simple,
		setSimple,
		brief,
		adventure,
		all,
		earned,
		plan,
		selectDay,
		next,
		chapter,
		day,
	} = journey;
	const { t, language } = useLanguage();
	return (
		<>
			<div className="row spread">
				<div className="eyebrow">{t("Your adventure")} / Budapest</div>
				<button type="button" onClick={() => setSimple(!simple)}>
					{simple ? t("Quest view") : t("Itinerary view")}
				</button>
			</div>
			<h1>{t("City Park, Budapest")}</h1>
			<button type="button" className="readJournal" onClick={journal}>
				{t("Travel journal")}
			</button>
			{!simple && (
				<div className="row identity">
					{brief.avatar !== null && <Portrait index={brief.avatar} />}
					<strong>{t(brief.primary)}</strong>
					<span>
						{adventure.done.length}/{all.length} {t("quests ·")} {earned.xp} XP
					</span>
					<span>{earned.badges.map(t).join(" · ")}</span>
				</div>
			)}
			<div className="row">
				{plan.map((d, i) => (
					<button
						type="button"
						key={d.date}
						aria-pressed={day === i}
						onClick={() => selectDay(i)}
					>
						{simple ? t("Day") : t("Chapter")} {i + 1} · {d.date} ·{" "}
						{d.stops.filter((s) => adventure.done.includes(s.id)).length}/
						{d.stops.length}
					</button>
				))}
			</div>
			<p>
				{next ? `${t("Next")} · ${t(places[next].name)}` : t("Day complete")} ·{" "}
				{t("From")} {t(places[brief.origin].name)} · {t(brief.pace)} ·{" "}
				{cash(total([chapter]), brief, language)} {t("tickets")}
			</p>
			{brief.notes && <p>{brief.notes}</p>}
			<p className="muted">
				{t("Snapshot")} {checked} ·{" "}
				{t(
					"Verify hours, weather, access and prices before visiting. Outdoor stops are exterior views. Walking legs use estimated distances and buffers. No live routing.",
				)}
			</p>
		</>
	);
}
