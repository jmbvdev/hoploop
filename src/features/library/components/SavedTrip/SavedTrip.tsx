import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import { current } from "../../../../domain/park-walk/adventure.ts";
import type { Trip } from "../../../../domain/library.ts";
import { Icon } from "../../../../shared/ui/Icon/Icon.tsx";
import { Avatar } from "../../../../shared/city/Avatar/Avatar.tsx";
import { destination } from "../../../../domain/city/trip.ts";

export function SavedTrip({
	trip,
	view,
	openJournal,
}: {
	trip: Trip;
	view: (id: string) => void;
	openJournal: (id: string) => void;
}) {
	const { t, language } = useLanguage();
	const isWorldTrip = "country" in trip;
	const title = isWorldTrip
		? trip.day
			? t(trip.city)
			: destination(trip, language)
		: "Budapest · " + current(trip).brief.start;
	const visited = isWorldTrip
		? trip.stops.filter((stop) => stop.done).length
		: trip.done.length;

	return (
		<div className="savedRow">
			<button className="saved" type="button" onClick={() => view(trip.uid)}>
				<Avatar role={isWorldTrip ? trip.role : "Explorer"} />
				<span>
					{title}
					<small>
						{isWorldTrip && (trip.name || t(trip.role)) + " · "}
						{visited} {t("visited")}
					</small>
				</span>
				<Icon name="arrow" />
			</button>
			<button
				type="button"
				className="readJournal"
				onClick={() => openJournal(trip.uid)}
			>
				{t("Travel journal")}
			</button>
		</div>
	);
}
