import { TravelLink } from "../../../../shared/ui/TravelLink/TravelLink.tsx";
import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import { photoUrl } from "../../../../domain/city/sideTrips.ts";

export function PhotoLink({ city, place }: { city: string; place: string }) {
	const { t } = useLanguage();
	return (
		<TravelLink
			className="photos"
			href={photoUrl(city, place)}
			label={t("Real photos") + " · " + place}
		>
			{t("Real photos")}
		</TravelLink>
	);
}
