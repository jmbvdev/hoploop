import { BackButton } from "../../shared/ui/BackButton.tsx";
import { useState } from "react";
import { useLanguage } from "../../shared/i18n/language.ts";
import type { Trip } from "../../domain/library.ts";
import { memoryLimit, today, type Memory } from "../../domain/journal.ts";
import { places, ids, type Id } from "../../domain/park-walk/catalog.ts";
import { current } from "../../domain/park-walk/adventure.ts";
import { destination } from "../../domain/city/trip.ts";
import { missions } from "../../domain/city/content.ts";
import { chapterArt, itinerary } from "../../domain/city/itinerary.ts";
import { cityFor } from "../../domain/city/cities.ts";
import { communityGuide } from "../../domain/city/community.ts";
import { useCatalog } from "../../shared/city/useCatalog.ts";
import { Art, Scene } from "../../shared/city/Scene.tsx";
import "./journal.css";

const parkArt: Record<Id, string> = {
	heroes: "square",
	hall: "craft",
	fine: "history",
	castle: "view",
	music: "music",
	roof: "garden",
	zoom: "photo",
};

const prompts = [
	{ art: "view", question: "Which view made you stop?" },
	{ art: "taste", question: "What would you order again?" },
	{ art: "compass", question: "What did you find by chance?" },
];

type Entry = {
	key: string;
	title: string;
	note: string;
	rating?: number;
	detail: string;
	art: string;
	visited: boolean;
	change: (patch: { note?: string; rating?: number }) => void;
};

function Stars({ entry }: { entry: Entry }) {
	const { t } = useLanguage();
	return (
		<fieldset
			className="scores"
			aria-label={[t("Rate this experience"), entry.title].join(" ")}
		>
			{[1, 2, 3, 4, 5].map((n) => (
				<button
					type="button"
					key={n}
					className={n <= (entry.rating ?? 0) ? "gold" : ""}
					aria-label={n + " " + t("out of 5")}
					aria-pressed={entry.rating === n}
					onClick={() => entry.change({ rating: n })}
				>
					★
				</button>
			))}
			{entry.rating && (
				<button
					type="button"
					className="resetScore"
					aria-label={t("Clear rating")}
					onClick={() => entry.change({ rating: undefined })}
				>
					<span aria-hidden="true">×</span>
					<span className="resetLabel">{t("Clear rating")}</span>
				</button>
			)}
		</fieldset>
	);
}

export function Journal({
	trip,
	back,
	save,
}: {
	trip: Trip;
	back: () => void;
	save: (trip: Trip) => void;
}) {
	const { language, t } = useLanguage();
	const [removing, confirm] = useState("");
	const catalog = useCatalog();
	const world = "stops" in trip;
	const city = world
		? trip.day
			? t(trip.city)
			: destination(trip, language)
		: "Budapest";
	const row =
		world &&
		catalog?.find(
			([name, code]) => name === trip.city && code === trip.country,
		);
	const guide = world
		? (cityFor(trip) ?? (row ? communityGuide(row) : undefined))
		: undefined;
	const plan =
		world && trip.day ? itinerary(guide, trip.day, trip.stops) : undefined;
	const journal = trip.journal ?? { reflection: "", memories: [] };
	function store(memories: Memory[]) {
		save({ ...trip, journal: { ...journal, memories } });
	}
	function changeMemory(uid: string, patch: Partial<Memory>) {
		store(
			journal.memories.map((m) => (m.uid === uid ? { ...m, ...patch } : m)),
		);
	}
	function add() {
		const uid = crypto.randomUUID();
		store([...journal.memories, { uid, title: "", note: "", date: today() }]);
		requestAnimationFrame(() => document.getElementById(uid)?.focus());
	}
	const planned: Entry[] = world
		? trip.stops.map((s, i) => ({
				key: s.activity,
				title:
					plan?.chapters[i].place ||
					s.place.trim() ||
					t(missions[s.activity][0]),
				note: s.note,
				rating: s.rating,
				visited: s.done,
				detail: t("Day") + " " + ((s.dayIndex ?? 0) + 1),
				art: chapterArt(s.activity),
				change: (patch) =>
					save({
						...trip,
						stops: trip.stops.map((stop) =>
							s === stop ? { ...stop, ...patch } : stop,
						),
					}),
			}))
		: ids.map((id) => {
				const day = current(trip).order.findIndex((stops) =>
					stops.includes(id),
				);
				return {
					key: id,
					title: t(places[id].name),
					note: trip.notes[id] ?? "",
					rating: trip.ratings?.[id],
					visited: trip.done.includes(id),
					detail: day >= 0 ? t("Day") + " " + (day + 1) : "",
					art: parkArt[id],
					change: (patch) =>
						save({
							...trip,
							...("rating" in patch
								? { ratings: { ...trip.ratings, [id]: patch.rating } }
								: { notes: { ...trip.notes, [id]: patch.note } }),
						}),
				};
			});
	const [initialNotes] = useState(
		() => new Set(planned.filter((e) => e.note.trim()).map((e) => e.key)),
	);
	const visits = planned.filter(
		(e) => e.visited || e.note.trim() || initialNotes.has(e.key),
	);
	const extras: Entry[] = journal.memories.map((m) => ({
		key: m.uid,
		title: m.title,
		note: m.note,
		detail: m.date,
		visited: true,
		rating: m.rating,
		art: "photo",
		change: (patch) => changeMemory(m.uid, patch),
	}));
	const entries = [...visits, ...extras];
	const scores = entries.flatMap((e) => (e.rating ? [e.rating] : []));
	const mean = scores.length
		? (scores.reduce((a, b) => a + b, 0) / scores.length).toLocaleString(
				language,
				{ maximumFractionDigits: 1 },
			)
		: "";
	const [exportState, setExportState] = useState<"idle" | "busy" | "error">(
		"idle",
	);
	async function download() {
		setExportState("busy");
		try {
			const { makeJournal } = await import("./journalPdf.ts");
			const file = await makeJournal({
				trip,
				city,
				language,
				guide,
				planned,
				mean,
			});
			const url = URL.createObjectURL(file);
			const a = document.createElement("a");
			a.href = url;
			a.download = "Hoploop-" + city + ".pdf";
			a.click();
			setTimeout(() => URL.revokeObjectURL(url), 30000);
			setExportState("idle");
		} catch {
			setExportState("error");
		}
	}
	return (
		<section className="journalBook">
			<div className="row spread">
				<BackButton onClick={back} label="Back to itinerary" />
				<button
					type="button"
					onClick={download}
					disabled={exportState === "busy"}
				>
					{t(
						exportState === "busy" ? "Preparing PDF…" : "Download journal PDF",
					)}
				</button>
			</div>
			{exportState === "error" && (
				<p role="alert">
					{t(
						"The PDF could not be created. Your notes are still here. Try again.",
					)}
				</p>
			)}
			<div className="journalCover">
				<Scene
					role={world ? trip.role : "Explorer"}
					title={city}
					scene={world ? guide?.scene : "budapest"}
				/>
				<div>
					<h1>{t("Travel journal")}</h1>
					<p aria-live="polite">
						{t("Experiences rated")} · {scores.length}{" "}
						{mean && <b>★ {mean}/5</b>}
					</p>
					<label>
						{t("What will you remember most?")}
						<textarea
							rows={3}
							maxLength={2000}
							value={journal.reflection}
							onChange={(e) =>
								save({
									...trip,
									journal: { ...journal, reflection: e.target.value },
								})
							}
						/>
					</label>
				</div>
				<ul className="journalPrompts" aria-label={t("Ideas for your journal")}>
					{prompts.map(({ art, question }) => (
						<li key={art}>
							<Art art={art} />
							<span>{t(question)}</span>
						</li>
					))}
				</ul>
			</div>
			<div className="row spread">
				<h2>{t("My experiences")}</h2>
				{extras.length < memoryLimit ? (
					<button className="primary" type="button" onClick={add}>
						+ {t("Add a memory")}
					</button>
				) : (
					<small>{t("You’ve added 30 extra memories.")}</small>
				)}
			</div>
			{!entries.length && (
				<p>
					{t(
						"Mark a stop as visited to rate it here, or add a memory of your own.",
					)}
				</p>
			)}
			{entries.map((entry, i) => {
				const extra = i >= visits.length;
				return (
					<article className="journalEntry" key={entry.key}>
						<div className="entryIntro">
							<Art art={entry.art} />
							{extra ? (
								<label>
									{t("Place or experience")}
									<input
										id={entry.key}
										maxLength={120}
										value={entry.title}
										onChange={(e) =>
											changeMemory(entry.key, { title: e.target.value })
										}
									/>
								</label>
							) : (
								<div>
									<small>{entry.detail}</small>
									<h3>{entry.title}</h3>
								</div>
							)}
						</div>
						{extra && (
							<label>
								{t("Date of visit")}
								<input
									type="date"
									min="0001-01-01"
									max="9999-12-31"
									value={entry.detail}
									onChange={(e) => {
										if (e.target.validity.valid)
											changeMemory(entry.key, { date: e.target.value });
									}}
								/>
							</label>
						)}
						{entry.visited ? (
							<Stars entry={entry} />
						) : (
							<small>{t("Not visited yet")}</small>
						)}
						<label className="entryNote">
							{t("Private note")}
							<textarea
								maxLength={500}
								rows={3}
								value={entry.note}
								onChange={(e) => entry.change({ note: e.target.value })}
							/>
						</label>
						{extra &&
							(removing === entry.key ? (
								<div className="row">
									<button
										type="button"
										onClick={() => {
											store(
												journal.memories.filter((m) => m.uid !== entry.key),
											);
											confirm("");
										}}
									>
										{t("Delete permanently")}
									</button>
									<button type="button" onClick={() => confirm("")}>
										{t("Cancel")}
									</button>
								</div>
							) : (
								<button
									className="removeMemory"
									type="button"
									onClick={() => confirm(entry.key)}
								>
									{t("Remove memory")}
								</button>
							))}
					</article>
				);
			})}
		</section>
	);
}
