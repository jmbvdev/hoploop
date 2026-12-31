import { useState } from "react";
import { useLanguage } from "../i18n/language.ts";
import { Avatar } from "./Chooser.tsx";
import { destination, searchUrl, type WorldTrip } from "./trip.ts";
import { missions } from "./content.ts";
import { Icon } from "../ui/Icon.tsx";
type Stop = WorldTrip["stops"][number];

export function WorldJourney({
	trip,
	save,
	journal,
}: {
	trip: WorldTrip;
	save: (trip: WorldTrip) => void;

	journal: () => void;
}) {
	const { language, t } = useLanguage();
	const { stops, role, name } = trip;
	const [index, pick] = useState(() =>
		Math.max(
			0,
			stops.findIndex((s) => !s.done),
		),
	);
	const stop = stops[index],
		[title, challenge] = missions[stop.activity];
	const count = stops.filter((s) => s.done).length;
	const next = stops.findIndex((s) => !s.done);
	function update(patch: Partial<Stop>) {
		save({
			...trip,
			stops: stops.map((s, i) => (i === index ? { ...s, ...patch } : s)),
		});
	}
	return (
		<section className="paper worldPlan">
			<div className="row identity">
				<Avatar role={role} />
				<strong>{name || t(role)}</strong>
				<span>
					{count}/{stops.length} {t("stops")}
				</span>
			</div>
			<h1>
				{t("Your day in")} {destination(trip, language)}
			</h1>
			<p>
				{next < 0
					? t("Adventure complete!")
					: t("Look up each stop on the map or add a place you already know.")}
			</p>
			<button className="readJournal" type="button" onClick={journal}>
				{t("Travel journal")}
			</button>
			<div className="questGrid">
				<div className="questPath">
					{stops.map((s, i) => (
						<button
							type="button"
							key={s.activity}
							aria-pressed={index === i}
							onClick={() => pick(i)}
						>
							<b>{s.done ? "✓" : i + 1}</b>
							{s.place.trim() || t(missions[s.activity][0])}
						</button>
					))}
				</div>
				<article className="mission">
					<small>
						{t(stop.place.trim() ? "Your choice" : "Suggested stop")}
					</small>
					<h2>{t(title)}</h2>
					<details key={stop.activity}>
						<summary>{t("Optional challenge")} · 25 XP</summary>
						<p>{t(challenge)}</p>
					</details>
					<a
						href={searchUrl(trip, stop.place.trim() || t(title), language)}
						target="_blank"
						rel="noreferrer"
					>
						<Icon name="pin" />
						{t(
							stop.place.trim()
								? "Open in Google Maps"
								: "Find a place on Google Maps",
						)}{" "}
						↗
					</a>
					<label>
						{t("Chosen place (optional)")}
						<input
							maxLength={120}
							readOnly={stop.done}
							value={stop.place}
							onChange={(e) => update({ place: e.target.value })}
						/>
					</label>
					<label>
						{t("Private note")}
						<textarea
							aria-describedby="journal-hint"
							value={stop.note}
							maxLength={500}
							onChange={(e) => update({ note: e.target.value })}
						/>
					</label>
					<small id="journal-hint">
						{t(
							"Keep this moment. At the end of your trip, download your notes, memories and ratings as a private PDF journal.",
						)}
					</small>
					{stop.done ? (
						<div className="row">
							<strong role="status">✓ {t("Visited")} +25 XP</strong>
							<button
								type="button"
								onClick={() => (next < 0 ? journal() : pick(next))}
							>
								{t(next < 0 ? "Read my journal" : "Next stop")}
							</button>
						</div>
					) : (
						<button
							className="primary"
							type="button"
							onClick={() => update({ done: true })}
						>
							{t("Mark visited")} <Icon name="check" />
						</button>
					)}
				</article>
			</div>
			<small>{t("Check opening hours and prices before you go.")}</small>
		</section>
	);
}
