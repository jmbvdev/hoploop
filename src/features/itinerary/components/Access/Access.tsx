import { TravelLink } from "../../../../shared/ui/TravelLink/TravelLink.tsx";
import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import type { Guide } from "../../../../domain/city/cities.ts";
import {
	localMoney,
	reviewDate,
	type Day,
	type Chapter,
} from "../../../../domain/city/itinerary.ts";

export function Access({
	city,
	stop,
	day,
}: {
	city?: Guide;
	stop: Chapter;
	day: Day;
}) {
	const { t, language } = useLanguage();
	if (stop.access === "ticket" && city?.ticket) {
		const ticket = city.ticket;
		const money = (price: number) => localMoney(price, city.currency, language);
		return (
			<>
				<strong>
					{ticket.minimum && money(ticket.minimum) + " – "}
					{money(ticket.price)} {t("per person")}
				</strong>
				<p>
					{t(ticket.booking)} {t("Budgeted for the group")} ·{" "}
					{money(ticket.price * day.people)}
				</p>
				<TravelLink href={ticket.url}>
					{t("Official tickets and booking")}
				</TravelLink>
				<small>
					{t("Price checked")} · {reviewDate}
				</small>
			</>
		);
	}
	return (
		<strong>
			{t(
				stop.access === "optional"
					? "Spending is optional. Check prices and reservations."
					: stop.access === "outdoors"
						? "Free to view from outside. Admission isn’t included."
						: "Check prices, opening times and booking.",
			)}
		</strong>
	);
}
