import { Picker } from "../../shared/ui/Picker.tsx";
import { useState } from "react";
import { useLanguage } from "../../shared/i18n/language.ts";
import { Icon } from "../../shared/ui/Icon.tsx";
import { missions } from "../../domain/city/content.ts";
import type { Guide } from "../../domain/city/cities.ts";
import {
	capacity,
	localMoney,
	planStops,
	themes,
	wantsTicket,
	type Day,
} from "../../domain/city/itinerary.ts";
import {
	activities,
	defaults,
	routes,
	type Activity,
	type Role,
	type Theme,
	type WorldTrip,
} from "../../domain/city/trip.ts";
import { Art } from "../../shared/city/Scene.tsx";

const themeArt: Record<Theme, string> = {
	"City highlights": "square",
	"Crafts and flavors": "craft",
	"Slow travel": "garden",
	"Food tour": "market",
	"Photo walk": "photo",
	"A walk through history": "history",
	"Games and live music": "music",
	"Mix your own": "compass",
};

export function TripQuestions({
	role,
	city,
	name,
	step,
	go,
	start,
}: {
	role: Role;
	city?: Guide;
	name: string;
	step: number;
	go: (n: number) => void;
	start: (trip: WorldTrip) => void;
}) {
	const { t, language } = useLanguage();
	const [theme, selectTheme] = useState(defaults[role]);
	const [picks, setPicks] = useState<Record<string, Activity[]>>({});
	const guideKey = city?.name ?? "";
	const choices =
		picks[guideKey] ??
		(city?.community
			? activities.filter((a) => city.places[a]).slice(0, 3)
			: routes["Mix your own"]);
	function choose(next: Activity[]) {
		setPicks((previous) => ({ ...previous, [guideKey]: next }));
	}
	const [alias, rename] = useState("");
	const [days, stay] = useState(1);
	const [hours, setHours] = useState<Day["hours"]>(6);
	const [time, begin] = useState(10);
	const [people, group] = useState(1);
	const currency = city?.currency ?? "EUR";
	const [amounts, setAmounts] = useState<Record<string, string>>({});
	const amount = amounts[currency] ?? "";
	function limit(value: string) {
		setAmounts((previous) => ({ ...previous, [currency]: value }));
	}
	const budget = amount === "" ? null : Number(amount);
	const day = { theme, days, hours, start: time, budget, people };
	const money = (n: number) => localMoney(n, currency, language);
	const custom = theme === "Mix your own";
	const stops = planStops(city, day, choices);
	const missing = custom ? choices.length - stops.length : 0;
	const valid =
		stops.length > 0 && days === new Set(stops.map((s) => s.dayIndex)).size;
	return (
		<form
			onSubmit={(e) => {
				e.preventDefault();
				if (step < 3) {
					if (step === 1 ? !custom || choices.length : valid) go(step + 1);
					return;
				}
				if (valid)
					start({
						uid: crypto.randomUUID(),
						city: name,
						country: city?.code ?? "",
						role,
						name: alias.trim(),
						day,
						stops,
					});
			}}
		>
			{step === 1 && (
				<>
					<div className="themeOptions">
						{themes.map((value) => (
							<button
								type="button"
								aria-pressed={theme === value}
								key={value}
								onClick={() => selectTheme(value)}
							>
								<Art art={themeArt[value]} />
								{t(value)}
							</button>
						))}
					</div>
					{custom && (
						<>
							<div className="interestList">
								{activities
									.filter((id) => !city || city.places[id])
									.map((id) => (
										<button
											type="button"
											key={id}
											aria-pressed={choices.includes(id)}
											onClick={() =>
												choose(
													choices.includes(id)
														? choices.filter((a) => a !== id)
														: [...choices, id],
												)
											}
										>
											{city?.community
												? city.places[id]?.[0]
												: t(missions[id][0])}
										</button>
									))}
							</div>
							{choices.length === 0 && (
								<p role="alert">{t("Choose at least one activity.")}</p>
							)}
						</>
					)}
					{role === "Custom" && (
						<label>
							{t("Traveler name (optional)")}
							<input
								name="traveler"
								value={alias}
								maxLength={32}
								onChange={(e) => rename(e.target.value)}
							/>
						</label>
					)}
				</>
			)}
			{step === 2 && (
				<>
					<fieldset>
						<legend>{t("Days in town")}</legend>
						<div className="days">
							{Array.from({ length: 7 }, (_, index) => index).map((i) => (
								<button
									key={i + 1}
									type="button"
									aria-pressed={i + 1 === days}
									onClick={() => stay(i + 1)}
								>
									{i + 1}
								</button>
							))}
						</div>
					</fieldset>
					<fieldset>
						<legend>{t("Time per day")}</legend>
						<div className="hours">
							{([3, 6, 9] as const).map((h) => (
								<button
									type="button"
									key={h}
									aria-pressed={hours === h}
									onClick={() => setHours(h)}
								>
									{h} h
									<small>
										{t("Up to")} {capacity(h)} {t("stops")}
									</small>
								</button>
							))}
						</div>
					</fieldset>
					<Picker
						label={t("Start each day at")}
						name="start"
						value={time}
						onChange={(input) => begin(Number(input))}
						options={[8, 9, 10, 11, 12, 13, 14].map((n) => ({
							value: n,
							label: n + ":00",
						}))}
					/>
					{missing > 0 && (
						<p role="status">
							{missing}{" "}
							{t(
								missing === 1
									? "activity won’t fit. Add time or adjust your interests."
									: "activities won’t fit. Add time or adjust your interests.",
							)}
						</p>
					)}
				</>
			)}
			{step === 3 && (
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
			)}
			{step >= 2 && !valid && (
				<div role="alert">
					<p>
						{t(
							choices.length === 0 && custom
								? "Choose at least one activity."
								: "Choose at least one activity per day or shorten the trip.",
						)}
					</p>
					<button type="button" onClick={() => go(1)}>
						{t("Edit interests")}
					</button>
				</div>
			)}
			<button
				type="submit"
				className="primary"
				disabled={step === 1 ? custom && !choices.length : !valid}
			>
				{t(step === 3 ? "Create my itinerary" : "Continue")}
				<Icon name="arrow" />
			</button>
		</form>
	);
}
