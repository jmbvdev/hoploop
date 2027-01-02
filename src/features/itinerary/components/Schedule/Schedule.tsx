import "./Schedule.css";
import { type Guide } from "../../../../domain/city/cities.ts";
import { useSchedule, type ScheduleProps } from "../../hooks/useSchedule.ts";
import { RouteSummary } from "../RouteSummary/RouteSummary.tsx";
import { DayNavigation } from "../DayNavigation/DayNavigation.tsx";
import { StopList } from "../StopList/StopList.tsx";
import { StopDetails } from "../StopDetails/StopDetails.tsx";
import { DayGuide } from "../DayGuide/DayGuide.tsx";

export function Schedule(props: ScheduleProps & { city?: Guide }) {
	const schedule = useSchedule(props);
	return (
		<section className="schedule">
			<RouteSummary {...schedule.summary} />
			<DayNavigation {...schedule.navigation} />
			<div className="routeGrid">
				<StopList {...schedule.list} />
				<StopDetails {...schedule.details} />
			</div>
			<DayGuide {...schedule.guide} />
		</section>
	);
}
