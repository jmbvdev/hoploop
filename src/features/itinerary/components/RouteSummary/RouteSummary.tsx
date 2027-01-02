import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import { Scene } from "../../../../shared/city/Scene/Scene.tsx";
import type { ScheduleModel } from "../../hooks/useSchedule.ts";

export function RouteSummary({
	trip,
	day,
	city,
	plan,
	money,
}: ScheduleModel["summary"]) {
	const { t } = useLanguage();

	return (
		<div className="routeHero">
			<Scene title={t(trip.city)} role={trip.role} scene={city?.scene} />
			<div>
				<h1>{t("Your itinerary")}</h1>
				<p>
					{trip.name || t(trip.role)} · {t(day.theme)} · {day.people}{" "}
					{t(day.people === 1 ? "traveler" : "travelers")}
				</p>
				<div className="row totals">
					<span>
						{t("Group budget")}{" "}
						<b>{day.budget === null ? t("No limit") : money(day.budget)}</b>
					</span>
					{plan.tickets > 0 && (
						<span>
							{t("Tickets")} <b>{money(plan.tickets)}</b>
						</span>
					)}
					{plan.remaining !== null && (
						<span>
							{t("Unallocated")} <b>{money(plan.remaining)}</b>
						</span>
					)}
				</div>
				{plan.excluded && (
					<small>
						{t(
							"The ticket exceeds your budget. The route includes an exterior stop instead.",
						)}
					</small>
				)}
				{plan.allowance !== null && plan.allowance > 0 && (
					<small>
						{t("Suggested limit per unpriced stop")} · {money(plan.allowance)}.{" "}
						{t("This is an allowance, not a quoted price.")}
					</small>
				)}
				{city?.community && (
					<small>
						{t("Community guide. Prices and reservations need checking.")}
					</small>
				)}
			</div>
		</div>
	);
}
