import { useState, useRef, useMemo } from "react";
import { useLanguage, translate } from "../i18n/language.ts";
import { communityGuide } from "./community.ts";
import { useCatalog } from "./useCatalog.ts";
import { cities } from "./cities.ts";
import { Scene, Art } from "./Scene.tsx";
import { TripQuestions } from "./TripQuestions.tsx";
import { countryName, type Role, type WorldTrip } from "./trip.ts";
import { Icon } from "../ui/Icon.tsx";

function normalize(value: string) {
	return value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").trim();
}
const aliases: Record<string, string[]> = {
	Lisbon: ["Lisboa"],
	Kyoto: ["Kioto", "京都"],
	Paris: ["París"],
};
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
	const questions = [
		"Where are we going?",
		"What would you like to explore?",
		"How much time do you have?",
		"How much would you like to spend?",
	];
	return (
		<section className="cityQuest">
			<div className="questNav">
				<button type="button" onClick={() => go(step - 1)}>
					{t("Back")}
				</button>
				<div className="pathSteps">
					<span className="stepCount">{step + 1} / 4</span>
					{["City", "Interests", "Time", "Budget"].map((label, i) => (
						<button
							key={label}
							type="button"
							disabled={i > step}
							aria-current={i === step ? "step" : undefined}
							onClick={() => go(i)}
						>
							{t(label)}
						</button>
					))}
				</div>
			</div>
			<div className="story">
				<div className="setting">
					<Scene
						role={role}
						title={current ? t(city) : city || t("New trip")}
						scene={current?.scene}
					/>
					<div className="speaker">
						<Art art={["compass", "compass", "watch", "coins"][step]} />
						<div>
							<strong>{t(role)}</strong>
							<p>
								{t(
									[
										"Choose a city and I’ll help you plan each day.",
										"Pick a route or mix your favorite activities.",
										"I’ll group nearby stops to save you time.",
										"Set a limit for the whole group. You can leave it open.",
									][step],
								)}
							</p>
						</div>
					</div>
				</div>
				<div className="question">
					<h1 tabIndex={-1} ref={heading}>
						{t(questions[step])}
					</h1>
					{step === 0 && (
						<form
							onSubmit={(e) => {
								e.preventDefault();
								if (city && (current || list)) go(1);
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
									{t("More destinations")}
								</button>
							)}
							{list?.length === 0 && (
								<p role="status">
									{t(
										"The extended catalogue could not load. The six illustrated guides are available.",
									)}
								</p>
							)}
							{!current && !list && (
								<p role="status">{t("Loading destinations…")}</p>
							)}
							{!current && list && (
								<p role="status">
									{t(
										"No city guide here yet. You can build a manual itinerary with activities and map searches. Prices and walking distances are unavailable.",
									)}
								</p>
							)}
							<button
								type="submit"
								className="primary"
								disabled={!city || (!current && !list)}
							>
								{t("Plan my trip")} <Icon name="arrow" />
							</button>
							{current?.scene === "budapest" && (
								<button type="button" className="parkLink" onClick={guide}>
									{t("Plan a walk in Budapest")}
								</button>
							)}
						</form>
					)}
					<div hidden={step === 0}>
						<TripQuestions
							key={city}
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
