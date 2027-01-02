import { ids, places } from "../../../../domain/park-walk/catalog.ts";
import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import { download } from "../../../../shared/storage.ts";
import type { ParkJourney } from "../../hooks/useParkJourney.ts";
import { routeExport } from "../../utils/routeExport.ts";

type RouteToolsProps = {
	journey: Pick<
		ParkJourney,
		"locked" | "brief" | "adventure" | "plan" | "apply" | "undoRevision"
	>;
	edit: () => void;
};
export function RouteTools({ journey, edit }: RouteToolsProps) {
	const { locked, brief, adventure, plan, apply, undoRevision } = journey;
	const { t } = useLanguage();
	return (
		<div className="row tools">
			<button
				type="button"
				onClick={() =>
					apply(
						{ rain: true },
						"Rain · prefer indoor stops, even if the day gets shorter",
					)
				}
			>
				{t("What if it rains?")}
			</button>
			<button
				type="button"
				onClick={() =>
					apply(
						{
							closed: ids.filter(
								(i) =>
									places[i].huf > 0 &&
									!locked.includes(i) &&
									!brief.must.includes(i),
							),
						},
						"Spend less · keep only required or protected tickets",
					)
				}
			>
				{t("Spend less")}
			</button>
			<button type="button" onClick={edit}>
				{t("Change preferences")}
			</button>
			<button
				type="button"
				disabled={adventure.history.length < 2}
				onClick={undoRevision}
			>
				{t("Undo revision")}
			</button>
			<button type="button" onClick={() => download(routeExport(plan))}>
				{t("Export route only")}
			</button>
		</div>
	);
}
