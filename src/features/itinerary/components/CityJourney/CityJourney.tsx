import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import { cityFor } from "../../../../domain/city/cities.ts";
import { communityGuide } from "../../../../domain/city/community.ts";
import { useCatalog } from "../../../../shared/city/hooks/useCatalog.ts";
import type { ScheduleProps } from "../../hooks/useSchedule.ts";
import { Schedule } from "../Schedule/Schedule.tsx";
import { LoadingTrail } from "../../../../shared/ui/LoadingTrail/LoadingTrail.tsx";

export function CityJourney(props: ScheduleProps) {
	const city = cityFor(props.trip);
	if (city || !props.trip.country) return <Schedule {...props} city={city} />;
	return <CommunityTrip {...props} />;
}
function CommunityTrip(props: ScheduleProps) {
	const { t } = useLanguage();
	const list = useCatalog();
	const item = list?.find(
		(row) => row[0] === props.trip.city && row[1] === props.trip.country,
	);
	if (!list) return <LoadingTrail label="Loading destinations…" />;
	return (
		<>
			{!item && (
				<p role="status">
					{t("Could not load the city guide. Saved notes are still available.")}
				</p>
			)}
			<Schedule {...props} city={item ? communityGuide(item) : undefined} />
		</>
	);
}
