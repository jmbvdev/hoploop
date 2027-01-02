import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import { ChapterArt } from "../../../../shared/city/ChapterArt/ChapterArt.tsx";
import type { ScheduleModel } from "../../hooks/useSchedule.ts";

export function StopList({
	today,
	index,
	select,
	trip,
	label,
	money,
	plan,
}: ScheduleModel["list"]) {
	const { t } = useLanguage();

	return (
		<div>
			<div className="scheduleStops">
				{today.map((c, i) => (
					<div key={c.activity}>
						{c.travel && (
							<small className="transfer">
								~ {c.travel.metres} m · {c.travel.walk} {t("min walk")}
							</small>
						)}
						<button
							type="button"
							aria-pressed={c.index === index}
							onClick={() => select(c.index)}
						>
							<ChapterArt activity={c.activity} />
							<span>
								<small>
									{trip.stops[c.index].done ? "✓ " : ""}
									{i + 1}. {c.time} – {c.end}
								</small>
								<b>{c.place || label(c)}</b>
								<small>
									{c.place && label(c) + " · "}
									{c.access === "ticket"
										? money(plan.tickets)
										: t(
												c.access === "outdoors"
													? "Free exterior"
													: c.access === "optional"
														? "Optional spend"
														: "Price unconfirmed",
											)}
								</small>
							</span>
						</button>
					</div>
				))}
			</div>
			<small>
				{t(
					"Suggested local times. Walking distances are approximate. Check opening hours and actual paths.",
				)}
			</small>
		</div>
	);
}
