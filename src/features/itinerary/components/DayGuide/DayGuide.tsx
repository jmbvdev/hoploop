import { TravelLink } from "../../../../shared/ui/TravelLink/TravelLink.tsx";
import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import { articleUrl } from "../../../../domain/city/community.ts";
import { Icon } from "../../../../shared/ui/Icon/Icon.tsx";
import { DayExtras } from "../DayExtras/DayExtras.tsx";
import { RouteMap } from "../RouteMap/RouteMap.tsx";
import { type ScheduleModel } from "../../hooks/useSchedule.ts";

export function DayGuide({
	city,
	map,
	active,
	today,
	trip,
	index,
	select,
	plan,
	save,
}: ScheduleModel["guide"]) {
	const { t } = useLanguage();

	return (
		<div className="guideExtras" id="expeditions">
			<div className="routeGrid">
				{(city || map) && (
					<div className="dayMap">
						<h2>
							{t("Day map")} · {active + 1}
						</h2>
						<RouteMap
							scene={city?.scene}
							visited={today.map((c) => trip.stops[c.index].done)}
							chapters={today}
							index={index}
							pick={select}
						/>
						{map && (
							<TravelLink className="openRoute" href={map}>
								<Icon name="pin" />
								{t("Open walking route")}
							</TravelLink>
						)}
					</div>
				)}
				{city && (
					<DayExtras
						key={active}
						city={city}
						trip={trip}
						chapters={plan.chapters}
						active={active}
						save={save}
					/>
				)}
			</div>
			{city?.community && (
				<aside className="localTip">
					<h2>{t("Community guide")}</h2>
					<p>
						{t(
							"Place names and locations adapted from English Wikivoyage, December 2026. See each article’s history for contributors.",
						)}
					</p>
					<TravelLink href={articleUrl(city.name)}>Wikivoyage</TravelLink> ·{" "}
					<TravelLink href="https://creativecommons.org/licenses/by-sa/4.0/">
						CC BY-SA 4.0
					</TravelLink>
					{" · "}
					<a href="/destinations.json" download>
						{t("Download guide data")}
					</a>
				</aside>
			)}
		</div>
	);
}
