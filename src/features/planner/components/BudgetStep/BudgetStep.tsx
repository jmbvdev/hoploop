import { Picker } from "../../../../shared/ui/Picker/Picker.tsx";
import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import { type Guide } from "../../../../domain/city/cities.ts";
import { localMoney, wantsTicket } from "../../../../domain/city/itinerary.ts";
import { type TripPreferences } from "../../hooks/useTripPreferences.ts";

export function BudgetStep({
	city,
	spending,
}: {
	city?: Guide;
	spending: TripPreferences["spending"];
}) {
	const { t, language } = useLanguage();
	const { day, stops, currency, amount, limit, group } = spending;
	const { theme, days, hours, people, budget } = day;
	const money = (n: number) => localMoney(n, currency, language);
	return (
		<>
			<p>
				{t(theme)} · {days} {t(days === 1 ? "day" : "days")} · {hours} h{" "}
				{t("per day")}
			</p>
			<Picker
				label={t("Travelers")}
				name="people"
				value={people}
				onChange={(input) => group(Number(input))}
				options={Array.from({ length: 12 }, (_, i) => ({
					value: i + 1,
					label: String(i + 1),
				}))}
			/>
			<label>
				{t("Total group budget")} ({currency})
				<input
					type="number"
					inputMode="numeric"
					name="budget"
					enterKeyHint="go"
					placeholder={t("No limit")}
					min="0"
					max="99999999"
					step="1"
					value={amount}
					onChange={(e) => limit(e.target.value)}
				/>
			</label>
			<div className="row">
				{[0, null].map((v) => (
					<button
						key={String(v)}
						type="button"
						aria-pressed={budget === v}
						onClick={() => limit(v === null ? "" : "0")}
					>
						{t(
							v === 0
								? city?.ticket
									? "Free visits only"
									: "Zero budget"
								: "No limit",
						)}
					</button>
				))}
			</div>
			<p className="budgetNote">
				{t(
					"Include tickets, meals and activities. Leave out transport and lodging.",
				)}
			</p>
			{city?.ticket &&
				wantsTicket(day) &&
				stops.some((s) => s.activity === "museum") && (
					<p className="quote">
						{city.ticket.place[0]} · {money(city.ticket.price * people)}
						<br />
						{t(
							budget !== null && budget < city.ticket.price * people
								? "Above budget. The route includes a walk outside instead."
								: "Included at the standard adult rate. Check availability.",
						)}
					</p>
				)}
			{!city?.ticket && (
				<p>{t("No verified prices. Your budget is a spending guide.")}</p>
			)}
		</>
	);
}
