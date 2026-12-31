import { useState } from "react";
import { useLanguage } from "../i18n/language.ts";
import { Avatar } from "./Chooser.tsx";
import {
	countries,
	countryName,
	defaults,
	routes,
	type Activity,
	type Theme,
	activities,
	type Role,
	type WorldTrip,
} from "./trip.ts";
import { missions } from "./content.ts";
import { toggle } from "../app/client.ts";
import { Icon } from "../ui/Icon.tsx";

function normalize(value: string) {
	return value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").trim();
}
const options = countries.map((code) => ({
	code,
	es: countryName(code, "es"),
	en: countryName(code, "en"),
}));
export function Destination({
	role,
	back,
	start,
	guide,
}: {
	role: Role;
	back: () => void;
	start: (trip: WorldTrip) => void;
	guide: () => void;
}) {
	const { language, t } = useLanguage();
	const [query, search] = useState("");
	const [country, select] = useState("");
	const [city, setCity] = useState("");
	const [name, setName] = useState("");
	const [theme, selectTheme] = useState(defaults[role]);
	const [choices, choose] = useState<Activity[]>(routes[theme]);
	const match = normalize(query);
	const results = options
		.filter(
			(o) =>
				normalize(o.en).includes(match) ||
				normalize(o.es).includes(match) ||
				o.code.toLowerCase() === match,
		)
		.sort((a, b) => a[language].localeCompare(b[language], language));
	return (
		<section className="paper planner">
			<div className="row spread">
				<button type="button" onClick={back}>
					{t("Back")}
				</button>
				<strong className="row">
					<Avatar role={role} />
					{t(role)}
				</strong>
			</div>
			<h1>{t("Where are you going?")}</h1>
			{!country ? (
				<>
					<label>
						{t("Country or territory")}
						<input
							type="search"
							autoComplete="off"
							placeholder={t("Find a country")}
							value={query}
							onChange={(e) => search(e.target.value)}
							onKeyDown={(e) => {
								if (e.key === "Enter" && results.length)
									select(
										results.find(
											(o) =>
												o.code.toLowerCase() === match ||
												normalize(o[language]) === match,
										)?.code ?? results[0].code,
									);
							}}
						/>
					</label>
					<div className="countries">
						{results.map((o) => (
							<button type="button" key={o.code} onClick={() => select(o.code)}>
								{o[language]} <span aria-hidden="true">{o.code}</span>
							</button>
						))}
						{!results.length && (
							<p role="status">{t("No match. Try another name.")}</p>
						)}
					</div>
				</>
			) : (
				<form
					onSubmit={(e) => {
						e.preventDefault();
						if (choices.length)
							start({
								uid: crypto.randomUUID(),
								country,
								city: city.trim(),
								role,
								name: name.trim(),
								stops: choices.map((activity) => ({
									activity,
									place: "",
									note: "",
									done: false,
								})),
							});
					}}
				>
					<button
						type="button"
						className="country"
						onClick={() => {
							select("");
							setCity("");
							search("");
						}}
					>
						<Icon name="pin" />
						{countryName(country, language)}{" "}
						<small>{t("Change country")}</small>
					</button>
					<label>
						{t("City or area (optional)")}
						<input
							maxLength={80}
							value={city}
							onChange={(e) => setCity(e.target.value)}
						/>
					</label>
					{role === "Custom" && (
						<label>
							{t("Traveler name (optional)")}
							<input
								value={name}
								onChange={(e) => setName(e.target.value)}
								maxLength={32}
							/>
						</label>
					)}
					<label>
						{t("Route style")}
						<select
							value={theme}
							onChange={(e) => {
								const selected = e.target.value as Theme;
								selectTheme(selected);
								if (selected !== "Mix your own") choose(routes[selected]);
							}}
						>
							{Object.keys(routes).map((r) => (
								<option key={r} value={r}>
									{t(r)}
								</option>
							))}
						</select>
					</label>
					<p className="routeSummary">
						{choices.map((id) => t(missions[id][0])).join(" → ")}
					</p>
					<details>
						<summary>
							{t("Edit stops")} ({choices.length})
						</summary>
						<div className="row">
							{activities.map((id) => (
								<button
									key={id}
									type="button"
									aria-pressed={choices.includes(id)}
									onClick={() => {
										selectTheme("Mix your own");
										choose(toggle(choices, id));
									}}
								>
									{t(missions[id][0])}
								</button>
							))}
						</div>
					</details>
					{!choices.length && (
						<p role="alert">{t("Choose at least one activity.")}</p>
					)}
					<button type="submit" className="primary" disabled={!choices.length}>
						{t("Create my itinerary")} <Icon name="arrow" />
					</button>
					{country === "HU" && (
						<div className="guideLink">
							<button type="button" onClick={guide}>
								{t("Plan a walk in Budapest")}
							</button>
							<p>
								{t("Explore City Park with walking times and a ticket budget.")}
							</p>
						</div>
					)}
				</form>
			)}
		</section>
	);
}
