import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import { Icon } from "../../../../shared/ui/Icon/Icon.tsx";
import { type ScheduleModel } from "../../hooks/useSchedule.ts";

export function DayNavigation({
	count,
	trip,
	journal,
	city,
	day,
	active,
	pick,
	plan,
}: ScheduleModel["navigation"]) {
	const { t } = useLanguage();

	return (
		<>
			<div className="dayNav">
				<div className="tripProgress">
					<small role="status">
						{count === trip.stops.length && (
							<strong>{t("Adventure complete!")} </strong>
						)}
						{count}/{trip.stops.length} {t("visited")} · {count * 25} XP
					</small>
					<progress
						max={trip.stops.length}
						value={count}
						aria-label={t("Visited stops")}
					/>
				</div>
				<div className="dayTools">
					<button className="readJournal" type="button" onClick={journal}>
						{t("Travel journal")}
					</button>
					{city && (
						<a className="bonusJump" href="#expeditions">
							{t("Map and side quests")} <Icon name="down" />
						</a>
					)}
				</div>
			</div>
			<div className="row dayPicker">
				{Array.from({ length: day.days ?? 1 }, (_, index) => index).map((i) => (
					<button
						type="button"
						key={i + 1}
						aria-pressed={i === active}
						onClick={() =>
							pick(plan.chapters.find((c) => c.dayIndex === i)?.index ?? 0)
						}
					>
						{t("Day")} {i + 1}
					</button>
				))}
			</div>
		</>
	);
}
