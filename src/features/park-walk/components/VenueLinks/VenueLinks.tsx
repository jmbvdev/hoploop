import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import type { ParkJourney } from "../../hooks/useParkJourney.ts";
export function VenueLinks({ place }: Pick<ParkJourney, "place">) {
	const { t } = useLanguage();
	return (
		<div className="row">
			<a href={place.source} target="_blank" rel="noreferrer">
				{t("Visitor source ↗")}
			</a>
			{place.schedule && (
				<a href={place.schedule} target="_blank" rel="noreferrer">
					{t("Hours ↗")}
				</a>
			)}
			{place.tickets && (
				<a href={place.tickets} target="_blank" rel="noreferrer">
					{t("2027 tickets ↗")}
				</a>
			)}
			<a
				href={`https://www.wikidata.org/wiki/${place.item}`}
				target="_blank"
				rel="noreferrer"
			>
				{t("Coordinates ↗")}
			</a>
			<a
				href={
					"https://www.openstreetmap.org/?mlat=" +
					place.lat +
					"&mlon=" +
					place.lon +
					"#map=17/" +
					place.lat +
					"/" +
					place.lon
				}
				target="_blank"
				rel="noreferrer"
			>
				{t("Open map ↗")}
			</a>
		</div>
	);
}
