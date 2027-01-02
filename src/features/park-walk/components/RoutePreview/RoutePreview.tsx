import { clock } from "../../../../domain/clock.ts";
import { current, route } from "../../../../domain/park-walk/adventure.ts";
import { places } from "../../../../domain/park-walk/catalog.ts";
import { keys, total } from "../../../../domain/park-walk/plan.ts";
import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import type { ParkJourney } from "../../hooks/useParkJourney.ts";
import type { JourneyProps } from "../../types.ts";
import { cash } from "../../utils/currency.ts";

type RoutePreviewProps = {
	journey: Pick<ParkJourney, "brief" | "plan" | "all" | "acceptRevision">;
	preview: JourneyProps["a"];
	propose: JourneyProps["propose"];
};
export function RoutePreview({ journey, preview, propose }: RoutePreviewProps) {
	const { brief, plan, all, acceptRevision } = journey;
	const { t, language } = useLanguage();
	return (
		<section className="paper preview">
			<h2>
				{t("Preview ·")} {t(current(preview).label)}
			</h2>
			<p>
				{t("Group tickets")} {cash(total(plan), brief, language)} →{" "}
				{cash(total(route(preview)), current(preview).brief, language)}.{" "}
				{t("Locked and completed visits stay in place.")}
			</p>
			{route(preview).map((d) => (
				<div key={d.date}>
					<strong>{d.date}</strong>
					{d.stops.map((s) => (
						<p key={s.id}>
							{clock(s.start)} · {t(places[s.id].name)} · {s.walk}{" "}
							{t("min walk")} {all.includes(s.id) ? "" : ` · ${t("new")}`}
						</p>
					))}
				</div>
			))}
			<p>
				{t("Removed ·")}{" "}
				{all
					.filter((id) => !keys(route(preview)).includes(id))
					.map((i) => t(places[i].name))
					.join(", ") || t("None")}
			</p>
			<button
				type="button"
				className="primary"
				onClick={() => acceptRevision(preview)}
			>
				{t("Apply revision")}
			</button>
			<button type="button" onClick={() => propose(null)}>
				{t("Keep original")}
			</button>
		</section>
	);
}
