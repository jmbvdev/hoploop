import { publicDemo } from "../../shared/api.ts";
import { BackButton } from "../../shared/ui/BackButton.tsx";
import { useState, useRef, useMemo } from "react";
import { useLanguage, translate } from "../../shared/i18n/language.ts";
import { communityGuide } from "../../domain/city/community.ts";
import { useCatalog } from "../../shared/city/useCatalog.ts";
import { cities } from "../../domain/city/cities.ts";
import { Scene, Art } from "../../shared/city/Scene.tsx";
import { TripQuestions } from "./TripQuestions.tsx";
import "./planner.css";
import {
	countryName,
	type Role,
	type WorldTrip,
} from "../../domain/city/trip.ts";
import { Icon } from "../../shared/ui/Icon.tsx";

function normalize(value: string) {
	return value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").trim();
}
const aliases: Record<string, string[]> = {
	Lisbon: ["Lisboa"],
	Kyoto: ["Kioto", "京都"],
	Paris: ["París"],
};

const steps = [
	{
		label: "City",
		question: "Where are we going?",
		hint: "Search by name or pick a city below.",
		art: "compass",
	},
	{
		label: "Interests",
		question: "What would you like to explore?",
		hint: "Choose a theme or combine activities.",
		art: "compass",
	},
	{
		label: "Time",
		question: "How much time do you have?",
		hint: "Choose when to start and how long to explore each day.",
		art: "watch",
	},
	{
		label: "Budget",
		question: "How much would you like to spend?",
		hint: "Set a group budget or leave it blank for no limit.",
		art: "coins",
	},
] as const;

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
	const list = useCatalog();
	const [visible, expand] = useState(6);
	const [query, search] = useState("");
	const [selected, select] = useState(cities[0].name);
	const [step, move] = useState(0);
	const heading = useRef<HTMLHeadingElement>(null);
	const match = normalize(query);
	const options = useMemo(
		() =>
			[
				...cities.map((c) => ({ name: c.name, code: c.code, scene: c.scene })),
				...(list ?? []).map(([name, code]) => ({ name, code, scene: "" })),
			].map((option) => ({
				...option,
				terms: [
					option.name,
					translate("es", option.name),
					...(aliases[option.name] ?? []),
				].map(normalize),
			})),
		[list],
	);
	const results = match
		? options.filter((c) => c.terms.some((term) => term.includes(match)))
		: options;
	const currentOption = results.find((c) => c.name === selected) ?? results[0];
	const listing = list?.find((row) => row[0] === currentOption?.name);
	const current = listing
		? communityGuide(listing)
		: cities.find((c) => c.name === currentOption?.name);
	const city = current?.name ?? query.trim();
	const ready = Boolean(city && (current || list));
	function go(index: number) {
		if (index < 0) {
			back();
			return;
		}
		move(index);
		window.scrollTo(0, 0);
		requestAnimationFrame(() =>
			heading.current?.focus({ preventScroll: true }),
		);
	}
	const { question, hint, art } = steps[step];
	return (
		<section className="cityQuest">
			<div className="questNav">
				<BackButton onClick={() => go(step - 1)} />
				<nav className="pathSteps" aria-label={t("Trip settings")}>
					{steps.map(({ label }, i) => (
						<button
							key={label}
							type="button"
							disabled={i !== 0 && !ready}
							aria-current={i === step ? "step" : undefined}
							onClick={() => go(i)}
						>
							{t(label)}
						</button>
					))}
				</nav>
			</div>
			<div className="story">
				<div className="setting">
					<Scene
						role={role}
						title={current ? t(city) : city || t("New trip")}
						scene={current?.scene}
					/>
					<div className="speaker">
						<Art art={art} />
						<div>
							<strong>{t(role)}</strong>
							<p>{t(hint)}</p>
						</div>
					</div>
				</div>
				<div className="question">
					<h1 tabIndex={-1} ref={heading}>
						{t(question)}
					</h1>
					{step === 0 && (
						<form
							onSubmit={(e) => {
								e.preventDefault();
								if (ready) go(1);
							}}
						>
							<label className="citySearch">
								<Icon name="pin" />
								<input
									name="city"
									type="search"
									autoComplete="off"
									maxLength={80}
									aria-label={t("Find a city, island or town")}
									placeholder={t("Search destinations")}
									value={query}
									onChange={(e) => {
										search(e.target.value);
										expand(6);
										select("");
									}}
								/>
							</label>
							<div className="cityChoices">
								{results.slice(0, visible).map((c) => (
									<button
										type="button"
										key={c.name}
										aria-pressed={currentOption === c}
										onClick={() => select(c.name)}
									>
										{c.scene ? (
											<span
												aria-hidden="true"
												className="panorama"
												data-scene={c.scene}
											/>
										) : (
											<Icon name="pin" />
										)}
										<span>
											{t(c.name)}
											<small>{countryName(c.code, language)}</small>
										</span>
										{currentOption === c && <Icon name="check" />}
									</button>
								))}
							</div>
							{results.length > visible && (
								<button
									type="button"
									className="browse"
									onClick={() => expand(visible + 12)}
								>
									{t("More destinations")} <Icon name="down" />
								</button>
							)}
							{list?.length === 0 && (
								<p role="status">
									{t(
										"Only the six illustrated guides are available. The rest of the catalog didn’t load.",
									)}
								</p>
							)}
							{!current && !list && (
								<p role="status">{t("Loading destinations…")}</p>
							)}
							{!current && list && (
								<p role="status">
									{t(
										"There’s no guide for this destination yet. Choose activities and look up places on the map. Prices and walking distances aren’t available.",
									)}
								</p>
							)}
							<button type="submit" className="primary" disabled={!ready}>
								{t("Plan my trip")} <Icon name="arrow" />
							</button>
							{!publicDemo && current?.scene === "budapest" && (
								<button type="button" className="parkLink" onClick={guide}>
									{t("Plan a walk in Budapest")}
								</button>
							)}
						</form>
					)}
					<div hidden={step === 0}>
						<TripQuestions
							role={role}
							city={current}
							name={city}
							step={step || 1}
							go={go}
							start={start}
						/>{" "}
					</div>
				</div>
			</div>
		</section>
	);
}
