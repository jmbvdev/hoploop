import { useState, useRef } from "react";
import { useLanguage } from "../i18n/language.ts";
import type { Guide, Location } from "./cities.ts";
import { articleUrl } from "./community.ts";
import { type Chapter, mapRoute } from "./itinerary.ts";
import { type WorldTrip, searchUrl } from "./trip.ts";
import { daySuggestions, walkingMinutes, photoUrl } from "./sideTrips.ts";
import { Chest } from "./Chest.tsx";
import "./expeditions.css";

export function PhotoLink({ city, place }: { city: string; place: string }) {
	const { t } = useLanguage();
	return (
		<a
			className="photos"
			href={photoUrl(city, place)}
			target="_blank"
			rel="noreferrer"
			aria-label={t("Real photos") + " · " + place}
		>
			{t("Real photos")} ↗
		</a>
	);
}

function TrailPath({ points, city }: { points: Location[]; city: string }) {
	const { t } = useLanguage();
	const url = mapRoute(
		city,
		points.map(([place]) => ({ place })),
	);
	return (
		<>
			<ol className="trailPath">
				{points.map(([place], i) => (
					<li key={place}>
						<b>{i + 1}</b>
						{place}
					</li>
				))}
			</ol>
			<div className="row spread">
				{url && (
					<a href={url} target="_blank" rel="noreferrer">
						{t("Open side route")} ↗
					</a>
				)}
				<small>
					~ {walkingMinutes(points)} {t("min walk")}
				</small>
			</div>
		</>
	);
}

type Props = {
	city: Guide;
	active: number;
	trip: WorldTrip;
	chapters: Chapter[];
	save: (trip: WorldTrip) => void;
};

export function DayExtras({ city, active, trip, chapters, save }: Props) {
	const { language, t } = useLanguage();
	const { ideas, field, trails, first, walk } = daySuggestions(
		city,
		chapters,
		active,
	);
	const [selected, select] = useState(first?.id);
	const trail = trails.find((s) => s.id === selected);
	const dialog = useRef<HTMLDialogElement>(null);
	const found = trip.discoveries ?? [];
	const collected = trail && found.includes(trail.id);
	function reveal() {
		if (!trail) return;
		if (!collected) save({ ...trip, discoveries: [...found, trail.id] });
		dialog.current?.showModal();
	}
	const local = city.local;
	const tips = local
		? [
				{ ...local, place: city.places[local.activity]?.[0] ?? "" },
				...(field?.tips ?? []),
			]
		: [];
	const focus = tips.length ? tips[active % tips.length] : undefined;
	return (
		<>
			<aside className="sideQuest">
				<div className="row spread">
					<strong>
						{t("Side quest")} · {t("Day")} {active + 1}
					</strong>
					{trail && (
						<small>
							{trails.filter((r) => found.includes(r.id)).length}/
							{trails.length} {t("chests opened")}
						</small>
					)}
				</div>
				{trail ? (
					<>
						<label className="selectTrail">
							<span>{t("Choose your expedition")}</span>
							<select
								value={trail.id}
								onChange={(e) => select(Number(e.target.value))}
							>
								{trails.map((r) => (
									<option key={r.id} value={r.id}>
										{t(r.title)}
										{found.includes(r.id) ? " ✓" : ""}
									</option>
								))}
							</select>
						</label>
						<TrailPath city={city.name} points={trail.points} />
						<button
							type="button"
							className="findTreasure"
							aria-haspopup="dialog"
							onClick={reveal}
						>
							<Chest open={collected} />
							<span>
								<b>{t(collected ? "Reopen chest" : "Open chest")}</b>
								<span>{t(trail.clue)}</span>
							</span>
						</button>
						<dialog
							aria-labelledby="treasure-heading"
							ref={dialog}
							className="treasure"
						>
							<div className="treasureScene">
								<div
									aria-hidden="true"
									className="panorama"
									data-scene={city.scene}
								/>
								<Chest open />
							</div>
							<div className="loot">
								<strong>{t("Discovery unlocked")}</strong>
								<h2 id="treasure-heading">{t(trail.title)}</h2>
								<b>{trail.points.at(-1)?.[0]}</b>
								<p>{t(trail.fact)}</p>
								<div className="row spread">
									<a href={trail.source} target="_blank" rel="noreferrer">
										{t("Read the source")} ↗
									</a>
									<PhotoLink
										city={city.name}
										place={trail.points.at(-1)?.[0] ?? ""}
									/>
								</div>
								<form method="dialog">
									<button className="primary" type="submit">
										{t("Back to the map")}
									</button>
								</form>
							</div>
						</dialog>
					</>
				) : walk.length >= 2 ? (
					<>
						<h2>{t("The scout’s detour")}</h2>
						<TrailPath city={city.name} points={walk} />
						<p>
							{t(
								"Look for a detail the stops have in common. Take a photo or write it in your journal.",
							)}
						</p>
					</>
				) : (
					<>
						<h2>{t("The scout’s challenge")}</h2>
						<p>
							{t(
								"Pick a stop and look for a sign of its past. Save the detail in your journal.",
							)}
						</p>
						<PhotoLink
							city={city.name}
							place={chapters.find((c) => c.dayIndex === active)?.place ?? ""}
						/>
					</>
				)}
				<small>
					{t(
						"Optional walk. Allow extra time for visits. Check access and prices separately.",
					)}
				</small>
			</aside>
			{ideas.length > 0 && (
				<details className="extraList">
					<summary>
						{t("More places for today")} · {ideas.length}
					</summary>
					<p>
						{t(
							"Approximate distance from the closest planned stop. These ideas are outside your schedule and budget.",
						)}
					</p>
					<ul>
						{ideas.map(({ point: [place], category, page, distance }) => (
							<li key={place}>
								<div>
									<b>{place}</b>
									<small>
										{category && t(category) + " · "}~ {distance} m
									</small>
								</div>
								<div className="row">
									<a
										href={searchUrl(trip, place, language)}
										target="_blank"
										rel="noreferrer"
									>
										{t("Map")} ↗
									</a>
									<PhotoLink city={city.name} place={place} />
									{page && (
										<a href={articleUrl(page)} target="_blank" rel="noreferrer">
											Wikivoyage ↗
										</a>
									)}
								</div>
							</li>
						))}
					</ul>
				</details>
			)}
			{field && local && focus && (
				<aside className="localTip daily">
					<div>
						<h2>{t("From a local guide")}</h2>
						<b>{focus.place}</b>
						<p>{t(focus.tip)}</p>
						<div className="row">
							<a href={focus.url} target="_blank" rel="noreferrer">
								{local.author} ↗
							</a>
							<a
								href={searchUrl(trip, focus.place, language)}
								target="_blank"
								rel="noreferrer"
							>
								{t("Open map ↗")}
							</a>
						</div>
					</div>
					<div className="reading">
						<a href={field.blog} target="_blank" rel="noreferrer">
							{t(city.name)} {t("in three days")} ↗
						</a>
						<details>
							<summary>{t("More local tips")}</summary>
							{tips
								.filter((tip) => tip !== focus)
								.map((tip) => (
									<div key={tip.tip}>
										<p>{t(tip.tip)}</p>
										<a
											href={searchUrl(trip, tip.place, language)}
											target="_blank"
											rel="noreferrer"
										>
											{tip.place} ↗
										</a>
										{" · "}
										<a href={tip.url} target="_blank" rel="noreferrer">
											{t("Read the source")} ↗
										</a>
									</div>
								))}
						</details>
					</div>
				</aside>
			)}
		</>
	);
}
