import { TravelLink } from "../../../../shared/ui/TravelLink/TravelLink.tsx";
import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import type { Location } from "../../../../domain/city/cities.ts";
import { mapRoute } from "../../../../domain/city/itinerary.ts";
import { walkingMinutes } from "../../../../domain/city/sideTrips.ts";

export function TrailPath({
	points,
	city,
}: {
	points: Location[];
	city: string;
}) {
	const { t } = useLanguage();
	const url = mapRoute(
		city,
		points.map(([place]) => ({ place })),
	);
	return (
		<>
			<ol className="trailPath">
				{points.map(([place], i) => (
					<li key={place}>
						<b>{i + 1}</b>
						{place}
					</li>
				))}
			</ol>
			<div className="row spread">
				{url && <TravelLink href={url}>{t("Open side route")}</TravelLink>}
				<small>
					~ {walkingMinutes(points)} {t("min walk")}
				</small>
			</div>
		</>
	);
}
