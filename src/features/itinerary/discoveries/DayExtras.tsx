import { Icon } from "../../../shared/ui/Icon.tsx";
import { Picker } from "../../../shared/ui/Picker.tsx";
import { Modal } from "../../../shared/ui/Modal.tsx";
import { TravelLink } from "../../../shared/ui/TravelLink.tsx";
import { useState, useRef } from "react";
import { useLanguage } from "../../../shared/i18n/language.ts";
import type { Guide, Location } from "../../../domain/city/cities.ts";
import { articleUrl } from "../../../domain/city/community.ts";
import { type Chapter, mapRoute } from "../../../domain/city/itinerary.ts";
import { type WorldTrip, searchUrl } from "../../../domain/city/trip.ts";
import {
	daySuggestions,
	walkingMinutes,
	photoUrl,
} from "../../../domain/city/sideTrips.ts";
import { Chest } from "./Chest.tsx";
import "./expeditions.css";

export function PhotoLink({ city, place }: { city: string; place: string }) {
	const { t } = useLanguage();
	return (
		<TravelLink
			className="photos"
			href={photoUrl(city, place)}
			label={t("Real photos") + " · " + place}
		>
			{t("Real photos")}
		</TravelLink>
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
				{url && <TravelLink href={url}>{t("Open side route")}</TravelLink>}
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
						<Picker
							className="selectTrail"
							label={t("Choose your expedition")}
							value={trail.id}
							onChange={(input) => select(Number(input))}
							options={trails.map((r) => ({
								value: r.id,
								label: t(r.title),
								found: found.includes(r.id),
							}))}
						/>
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
						<Modal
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
								<button
									type="button"
									className="sheetClose"
									aria-label={t("Close")}
									onClick={() => dialog.current?.close()}
								>
									<Icon name="close" />
								</button>
							</div>
							<div className="loot">
								<strong>{t("Discovery unlocked")}</strong>
								<h2 id="treasure-heading">{t(trail.title)}</h2>
								<b>{trail.points.at(-1)?.[0]}</b>
								<p>{t(trail.fact)}</p>
								<div className="row spread">
									<TravelLink href={trail.source}>
										{t("Read the source")}
									</TravelLink>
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
						</Modal>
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
									<TravelLink href={searchUrl(trip, place, language)}>
										{t("Map")}
									</TravelLink>
									<PhotoLink city={city.name} place={place} />
									{page && (
										<TravelLink href={articleUrl(page)}>Wikivoyage</TravelLink>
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
						<div className="tipTitle">
							<div aria-hidden="true" className="pocketGuide">
								<div className="panorama" data-scene={city.scene} />
								<svg
									aria-hidden="true"
									viewBox="0 0 100 30"
									fill="currentColor"
								>
									<path d="M12 5h8v6h6v8h-6v6h-8v-6H6v-8h6zM40 14h6v3h-6zm9 0h6v3h-6z" />
									<g stroke="currentColor" strokeWidth="2.5">
										<circle cx="76" cy="18" r="5" fill="#ffcf42" />
										<circle cx="90" cy="11" r="5" fill="#ff885d" />
									</g>
								</svg>
							</div>
							<div>
								<h2>{t("From a local guide")}</h2>
								<b>{focus.place}</b>
							</div>
						</div>
						<p>{t(focus.tip)}</p>
						<div className="row">
							<TravelLink href={focus.url}>{local.author}</TravelLink>
							<TravelLink href={searchUrl(trip, focus.place, language)}>
								{t("Open map")}
							</TravelLink>
						</div>
					</div>
					<div className="reading">
						<TravelLink href={field.blog}>
							{t(city.name)} {t("in three days")}
						</TravelLink>
						<details>
							<summary>{t("More local tips")}</summary>
							{tips
								.filter((tip) => tip !== focus)
								.map((tip) => (
									<div key={tip.tip}>
										<p>{t(tip.tip)}</p>
										<TravelLink href={searchUrl(trip, tip.place, language)}>
											{tip.place}
										</TravelLink>
										{" · "}
										<TravelLink href={tip.url}>
											{t("Read the source")}
										</TravelLink>
									</div>
								))}
						</details>
					</div>
				</aside>
			)}
		</>
	);
}
