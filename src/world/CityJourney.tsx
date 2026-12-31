import { TravelLink } from "../ui/TravelLink.tsx";
import { DayExtras, PhotoLink } from "./DayExtras.tsx";
import { useState, useRef } from "react";
import { useLanguage } from "../i18n/language.ts";
import { Scene, ChapterArt } from "./Scene.tsx";
import { cityFor, type Guide } from "./cities.ts";
import { articleUrl, communityGuide } from "./community.ts";
import { useCatalog } from "./useCatalog.ts";
import { missions } from "./content.ts";
import { searchUrl, type WorldTrip } from "./trip.ts";
import {
	itinerary,
	localMoney,
	mapRoute,
	reviewDate,
	type Day,
	type Chapter,
} from "./itinerary.ts";
import { Icon } from "../ui/Icon.tsx";
import { RouteMap } from "./RouteMap.tsx";

type Props = {
	trip: WorldTrip;
	day: Day;
	save: (trip: WorldTrip) => void;

	journal: () => void;
};
export function CityJourney(props: Props) {
	const city = cityFor(props.trip);
	if (city || !props.trip.country) return <Schedule {...props} city={city} />;
	return <CommunityTrip {...props} />;
}
function CommunityTrip(props: Props) {
	const { t } = useLanguage();
	const list = useCatalog();
	const item = list?.find(
		(row) => row[0] === props.trip.city && row[1] === props.trip.country,
	);
	if (!list) return <p role="status">{t("Loading destinations…")}</p>;
	return (
		<>
			{!item && (
				<p role="status">
					{t("Could not load the city guide. Saved notes are still available.")}
				</p>
			)}
			<Schedule {...props} city={item ? communityGuide(item) : undefined} />
		</>
	);
}

function Access({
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
					? "Spending optional. Check prices and booking."
					: stop.access === "outdoors"
						? "Free exterior stop. Entry not included."
						: "Check prices, opening times and booking.",
			)}
		</strong>
	);
}
function Schedule({
	trip,
	day,
	save,
	journal,
	city,
}: Props & { city?: Guide }) {
	const { t, language } = useLanguage();
	const [index, pick] = useState(() =>
		Math.max(
			0,
			trip.stops.findIndex((s) => !s.done),
		),
	);
	const panel = useRef<HTMLElement>(null);
	const plan = itinerary(city, day, trip.stops);
	const stop = trip.stops[index],
		chapter = plan.chapters[index];
	const [title, challenge] = missions[stop.activity];
	const active = chapter.dayIndex;
	const today = plan.chapters.filter((c) => c.dayIndex === active);
	const map = mapRoute(trip.city, today);
	const money = (n: number) => localMoney(n, city?.currency ?? "EUR", language);
	const count = trip.stops.filter((s) => s.done).length;
	const next = trip.stops.findIndex((s) => !s.done);
	function update(patch: Partial<typeof stop>) {
		save({
			...trip,
			stops: trip.stops.map((s, i) => (i === index ? { ...s, ...patch } : s)),
		});
	}
	function select(i: number) {
		pick(i);
		if (window.matchMedia("(max-width:760px)").matches)
			requestAnimationFrame(() => panel.current?.focus());
	}
	const source = city?.community?.[stop.activity];
	function label(c: Chapter) {
		if (city?.community)
			return t(city.community[c.activity]?.category ?? "Suggested stop");
		if (!city) return t(missions[c.activity][0]);
		if (c.access === "ticket") return t("Cultural visit");
		const areas: Partial<Record<typeof c.activity, string>> = {
			food: "Local cuisine",
			streetFood: "Street food",
			bakery: "Sweet treats",
			cafe: "Coffee break",
			market: "Market area",
			craft: "Crafts and shops",
			bookshop: "Books",
			music: "Music scene",
			theater: "Theater district",
			arcade: "Entertainment",
			view: "Views",
			sunset: "Evening views",
			museum: "Cultural walk",
		};
		return t(areas[c.activity] ?? missions[c.activity][0]);
	}
	return (
		<section className="schedule">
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
							{t("Suggested limit per unpriced stop")} · {money(plan.allowance)}
							. {t("This is an allowance, not a quoted price.")}
						</small>
					)}
					{city?.community && (
						<small>
							{t("Community guide. Prices and reservations need checking.")}
						</small>
					)}
				</div>
			</div>
			<div className="dayNav">
				<div className="tripProgress">
					<small role="status">
						{count === trip.stops.length && (
							<strong>{t("Adventure complete!")} </strong>
						)}
						{count}/{trip.stops.length} {t("visited")} · {count * 25} XP
					</small>
					<progress
						max={trip.stops.length}
						value={count}
						aria-label={t("Visited stops")}
					/>
				</div>
				<div className="dayTools">
					<button className="readJournal" type="button" onClick={journal}>
						{t("Travel journal")}
					</button>
					{city && (
						<a className="bonusJump" href="#expeditions">
							{t("Map and side quests")} <Icon name="down" />
						</a>
					)}
				</div>
			</div>
			<div className="row dayPicker">
				{Array.from({ length: day.days ?? 1 }, (_, index) => index).map((i) => (
					<button
						type="button"
						key={i + 1}
						aria-pressed={i === active}
						onClick={() =>
							pick(plan.chapters.find((c) => c.dayIndex === i)?.index ?? 0)
						}
					>
						{t("Day")} {i + 1}
					</button>
				))}
			</div>
			<div className="routeGrid">
				<div>
					<div className="scheduleStops">
						{today.map((c, i) => (
							<div key={c.activity}>
								{c.travel && (
									<small className="transfer">
										~ {c.travel.metres} m · {c.travel.walk} {t("min walk")}
									</small>
								)}
								<button
									type="button"
									aria-pressed={c.index === index}
									onClick={() => select(c.index)}
								>
									<ChapterArt activity={c.activity} />
									<span>
										<small>
											{trip.stops[c.index].done ? "✓ " : ""}
											{i + 1}. {c.time} – {c.end}
										</small>
										<b>{c.place || label(c)}</b>
										<small>
											{c.place && label(c) + " · "}
											{c.access === "ticket"
												? money(plan.tickets)
												: t(
														c.access === "outdoors"
															? "Free exterior"
															: c.access === "optional"
																? "Optional spend"
																: "Price unconfirmed",
													)}
										</small>
									</span>
								</button>
							</div>
						))}
					</div>
					<small>
						{t(
							"Suggested local times. Walking distances are approximate. Check opening hours and actual paths.",
						)}
					</small>
				</div>
				<article ref={panel} tabIndex={-1} id="chapter" className="chapter">
					<div className="chapterTitle">
						<ChapterArt activity={stop.activity} />
						<div>
							<small>
								{t("Chapter")} {index + 1} · {chapter.time}
							</small>
							<h2>{chapter.place || t(title)}</h2>
						</div>
					</div>
					<p>
						{label(chapter)} ·{" "}
						{t(
							stop.place.trim()
								? "Your choice"
								: chapter.travel && chapter.travel.metres <= 800
									? "A short walk from your previous stop."
									: "Suggested stop",
						)}
					</p>
					<Access city={city} stop={chapter} day={day} />
					<div className="stopLinks">
						<PhotoLink city={trip.city} place={chapter.place || t(title)} />
						<TravelLink
							href={searchUrl(trip, chapter.place || t(title), language)}
						>
							{t("Open in Google Maps")}
						</TravelLink>
						{source && (
							<TravelLink href={articleUrl(source.page)}>Wikivoyage</TravelLink>
						)}
					</div>
					<details key={stop.activity}>
						<summary>{t("Optional challenge")} · 25 XP</summary>
						<p>
							{t(
								source ||
									(chapter.access === "outdoors" &&
										chapter.activity === "museum")
									? "Find a detail you would show a friend. Save it in your notes."
									: challenge,
							)}
						</p>
					</details>
					{(!city || stop.place) && (
						<label>
							{t("Chosen place (optional)")}
							<input
								name="place"
								value={stop.place}
								maxLength={120}
								readOnly={stop.done}
								onChange={(e) => update({ place: e.target.value })}
							/>
						</label>
					)}
					<label>
						{t("Private note")}
						<textarea
							aria-describedby="journal-hint"
							name="note"
							rows={2}
							maxLength={500}
							value={stop.note}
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
								onClick={() => (next < 0 ? journal() : select(next))}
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
			<div className="guideExtras" id="expeditions">
				<div className="routeGrid">
					{(city || map) && (
						<div className="dayMap">
							<h2>
								{t("Day map")} · {active + 1}
							</h2>
							<RouteMap
								scene={city?.scene}
								visited={today.map((c) => trip.stops[c.index].done)}
								chapters={today}
								index={index}
								pick={select}
							/>
							{map && (
								<TravelLink className="openRoute" href={map}>
									<Icon name="pin" />
									{t("Open walking route")}
								</TravelLink>
							)}
						</div>
					)}
					{city && (
						<DayExtras
							key={active}
							city={city}
							trip={trip}
							chapters={plan.chapters}
							active={active}
							save={save}
						/>
					)}
				</div>
				{city?.community && (
					<aside className="localTip">
						<h2>{t("Community guide")}</h2>
						<p>
							{t(
								"Place names and locations adapted from English Wikivoyage, December 2026. See each article’s history for contributors.",
							)}
						</p>
						<TravelLink href={articleUrl(city.name)}>Wikivoyage</TravelLink> ·{" "}
						<TravelLink href="https://creativecommons.org/licenses/by-sa/4.0/">
							CC BY-SA 4.0
						</TravelLink>
						{" · "}
						<a href="/destinations.json" download>
							{t("Download guide data")}
						</a>
					</aside>
				)}
			</div>
		</section>
	);
}
