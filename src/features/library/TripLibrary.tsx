import { useLanguage } from "../../shared/i18n/language.ts";
import { current } from "../../domain/park-walk/adventure.ts";
import type { Trip } from "../../domain/library.ts";
import { Icon } from "../../shared/ui/Icon.tsx";
import { Avatar } from "../../shared/city/Avatar.tsx";
import { destination } from "../../domain/city/trip.ts";

type TripLibraryProps = {
	entries: readonly { trip: Trip }[];
	credits?: number;
	newTrip: () => void;
	planWalk: () => void;
	view: (id: string) => void;
	openJournal: (id: string) => void;
};

function SavedTrip({
	trip,
	view,
	openJournal,
}: Pick<TripLibraryProps, "view" | "openJournal"> & { trip: Trip }) {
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

export function TripLibrary({
	entries,
	credits,
	newTrip,
	planWalk,
	view,
	openJournal,
}: TripLibraryProps) {
	const { t } = useLanguage();
	return (
		<section className="paper planner library">
			<div className="row spread">
				<h1>{t("My trips")}</h1>
				<button className="primary" type="button" onClick={newTrip}>
					{t("New trip")}
				</button>
			</div>
			{entries.length ? (
				<>
					<h2>{t("Saved adventures")}</h2>
					{entries.map(({ trip }) => (
						<SavedTrip
							key={trip.uid}
							trip={trip}
							view={view}
							openJournal={openJournal}
						/>
					))}
				</>
			) : (
				<p>
					{t(
						"Choose New trip to plan a route, or try the Budapest walk below.",
					)}
				</p>
			)}
			<div className="guideLink">
				<h2>{t("Budapest walking guide")}</h2>
				<p>
					{t(
						"See how long it takes to walk between stops in City Park and what tickets might cost.",
					)}
				</p>
				<div className="row">
					<button type="button" onClick={planWalk}>
						{t("Plan a walk in Budapest")}
					</button>
				</div>
				{credits !== undefined && (
					<small>
						{credits} {t("free plans left")}
					</small>
				)}
			</div>
		</section>
	);
}
