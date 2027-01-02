import { TravelLink } from "../../../../shared/ui/TravelLink/TravelLink.tsx";
import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import { type Guide } from "../../../../domain/city/cities.ts";
import { type WorldTrip, searchUrl } from "../../../../domain/city/trip.ts";
import type { daySuggestions } from "../../../../domain/city/sideTrips.ts";

type LocalTipsProps = {
	city: Guide;
	trip: WorldTrip;
	active: number;
	field: ReturnType<typeof daySuggestions>["field"];
};
export function LocalTips({ city, trip, active, field }: LocalTipsProps) {
	const { t, language } = useLanguage();
	const local = city.local;
	if (!field || !local) return null;
	const tips = [
		{ ...local, place: city.places[local.activity]?.[0] ?? "" },
		...field.tips,
	];
	const focus = tips[active % tips.length];
	return (
		<aside className="localTip daily">
			<div>
				<div className="tipTitle">
					<div aria-hidden="true" className="pocketGuide">
						<div className="panorama" data-scene={city.scene} />
						<svg aria-hidden="true" viewBox="0 0 100 30" fill="currentColor">
							<path d="M12 5h8v6h6v8h-6v6h-8v-6H6v-8h6zM40 14h6v3h-6zm9 0h6v3h-6z" />
							<g stroke="currentColor" strokeWidth="2.5">
								<circle cx="76" cy="18" r="5" fill="#ffcf42" />
								<circle cx="90" cy="11" r="5" fill="#ff885d" />
							</g>
						</svg>
					</div>
					<div>
						<h2>{t("From a local guide")}</h2>
						<b>{focus.place}</b>
					</div>
				</div>
				<p>{t(focus.tip)}</p>
				<div className="row">
					<TravelLink href={focus.url}>{local.author}</TravelLink>
					<TravelLink href={searchUrl(trip, focus.place, language)}>
						{t("Open map")}
					</TravelLink>
				</div>
			</div>
			<div className="reading">
				<TravelLink href={field.blog}>
					{t(city.name)} {t("in three days")}
				</TravelLink>
				<details>
					<summary>{t("More local tips")}</summary>
					{tips
						.filter((tip) => tip !== focus)
						.map((tip) => (
							<div key={tip.tip}>
								<p>{t(tip.tip)}</p>
								<TravelLink href={searchUrl(trip, tip.place, language)}>
									{tip.place}
								</TravelLink>
								{" · "}
								<TravelLink href={tip.url}>{t("Read the source")}</TravelLink>
							</div>
						))}
				</details>
			</div>
		</aside>
	);
}
