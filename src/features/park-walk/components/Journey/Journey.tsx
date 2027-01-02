import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import { useParkJourney } from "../../hooks/useParkJourney.ts";
import type { JourneyProps } from "../../types.ts";
import { Budget } from "../Budget/Budget.tsx";
import { JourneyHeader } from "../JourneyHeader/JourneyHeader.tsx";
import { JourneyHistory } from "../JourneyHistory/JourneyHistory.tsx";
import { MapView } from "../MapView/MapView.tsx";
import { RoutePreview } from "../RoutePreview/RoutePreview.tsx";
import { RouteTools } from "../RouteTools/RouteTools.tsx";
import { StopGuide } from "../StopGuide/StopGuide.tsx";
import { Timeline } from "../Timeline/Timeline.tsx";

export function Journey(props: JourneyProps) {
	const { t } = useLanguage();
	const { journal, edit, preview, propose } = props;
	const journey = useParkJourney(props);
	const {
		adventure,
		brief,
		plan,
		save,
		simple,
		order,
		day,
		focus,
		setFocus,
		status,
		setStatus,
	} = journey;
	return (
		<section className="journey">
			<JourneyHeader journal={journal} journey={journey} />
			{preview ? (
				<RoutePreview preview={preview} propose={propose} journey={journey} />
			) : (
				<>
					<RouteTools edit={edit} journey={journey} />
					<Budget adventure={adventure} brief={brief} plan={plan} save={save} />
					<div className="split">
						<Timeline journey={journey} />
						<div>
							{!simple && (
								<MapView
									route={order[day]}
									origin={brief.origin}
									done={adventure.done}
									active={focus}
									select={setFocus}
								/>
							)}

							<StopGuide journey={journey} />
						</div>
					</div>
					<JourneyHistory adventure={adventure} />
				</>
			)}
			{status && (
				<div className="toast" role="status">
					{t(status)}{" "}
					<button type="button" onClick={() => setStatus("")}>
						{t("Close")}
					</button>
				</div>
			)}
		</section>
	);
}
