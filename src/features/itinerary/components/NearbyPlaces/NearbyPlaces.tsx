import { TravelLink } from "../../../../shared/ui/TravelLink/TravelLink.tsx";
import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import { articleUrl } from "../../../../domain/city/community.ts";
import { type WorldTrip, searchUrl } from "../../../../domain/city/trip.ts";
import type { daySuggestions } from "../../../../domain/city/sideTrips.ts";
import { PhotoLink } from "../PhotoLink/PhotoLink.tsx";

type NearbyPlacesProps = {
	city: string;
	trip: WorldTrip;
	ideas: ReturnType<typeof daySuggestions>["ideas"];
};
export function NearbyPlaces({ city, trip, ideas }: NearbyPlacesProps) {
	const { t, language } = useLanguage();
	if (!ideas.length) return null;
	return (
		<details className="extraList">
			<summary>
				{t("More places for today")} · {ideas.length}
			</summary>
			<p>
				{t(
					"Approximate distance from the closest planned stop. These ideas are outside your schedule and budget.",
				)}
			</p>
			<ul>
				{ideas.map(({ point: [place], category, page, distance }) => (
					<li key={place}>
						<div>
							<b>{place}</b>
							<small>
								{category && t(category) + " · "}~ {distance} m
							</small>
						</div>
						<div className="row">
							<TravelLink href={searchUrl(trip, place, language)}>
								{t("Map")}
							</TravelLink>
							<PhotoLink city={city} place={place} />
							{page && (
								<TravelLink href={articleUrl(page)}>Wikivoyage</TravelLink>
							)}
						</div>
					</li>
				))}
			</ul>
		</details>
	);
}
