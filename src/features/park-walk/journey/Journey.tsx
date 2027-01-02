import { useLanguage } from "../../../shared/i18n/language.ts";
import { useState, useEffect } from "react";
import {
	awards,
	complete,
	current,
	revise,
	route,
	undo,
	type Adventure,
} from "../../../domain/park-walk/adventure.ts";
import {
	type Id,
	ids,
	places,
	checked,
} from "../../../domain/park-walk/catalog.ts";
import { clock } from "../../../domain/clock.ts";
import { distance } from "../../../domain/distance.ts";
import { keys, sequence, total } from "../../../domain/park-walk/plan.ts";
import { download } from "../../../shared/storage.ts";
import { message } from "../../../shared/api.ts";
import { toggle } from "../toggle.ts";
import { Portrait } from "../../../shared/ui/Portrait.tsx";
import { MapView } from "./Map.tsx";
import { Budget, cash } from "./Budget.tsx";
export function Journey({
	journal,
	a,
	save,
	edit,
	preview,
	propose,
}: {
	journal: () => void;
	a: Adventure;
	save: (a: Adventure) => void;
	edit: () => void;
	preview: Adventure | null;
	propose: (v: Adventure | null) => void;
}) {
	const { t, language } = useLanguage();
	const b = current(a).brief,
		p = route(a),
		[day, open] = useState(0),
		[chosen, pick] = useState<Id | null>(null);
	const [simple, mode] = useState(false),
		[error, say] = useState("");
	const chapter = p[day] ?? p[0],
		order = sequence(p),
		all = keys(p),
		next = chapter.stops.find((s) => !a.done.includes(s.id))?.id;
	const focus = chosen ?? next ?? chapter.stops[0].id,
		place = places[focus],
		index = chapter.stops.findIndex((s) => s.id === focus);
	const locked = [...a.done, ...a.locked],
		remaining = ids.filter((id) => !all.includes(id) && !b.avoid.includes(id));
	const earned = awards(a);
	useEffect(() => () => window.speechSynthesis?.cancel(), []);
	function apply(change: Parameters<typeof revise>[2], reason: string) {
		try {
			const revised = revise(a, b, change, reason);
			if (JSON.stringify(order) === JSON.stringify(sequence(route(revised))))
				throw Error("No better feasible change with these constraints.");
			propose(revised);
			say("");
			window.scrollTo(0, 0);
		} catch (e) {
			say(message(e));
		}
	}
	function manual(newOrder: Id[], reason: string) {
		apply({ order: order.map((d, i) => (i === day ? newOrder : d)) }, reason);
	}
	function move(i: number, by: number) {
		const list = [...order[day]];
		[list[i], list[i + by]] = [list[i + by], list[i]];
		manual(list, "Change visit order");
	}
	function finish(id: Id) {
		save(complete(a, id));
		pick(id);
		say("Discovery saved to your journal.");
	}
	function locate() {
		if (!navigator.geolocation) {
			say("Location unavailable. Complete manually.");
			return;
		}
		navigator.geolocation.getCurrentPosition(
			({ coords }) => {
				const metres = distance(place, {
					lat: coords.latitude,
					lon: coords.longitude,
				});
				say(
					coords.accuracy <= 100 && metres <= 120
						? t("Near this stop. Confirm your visit manually.")
						: t(
								"Location is inconclusive. Manual check-in is always available.",
							),
				);
			},
			() => say("Location unavailable. Complete manually."),
			{ timeout: 8000, maximumAge: 0 },
		);
	}
	return (
		<section className="journey">
			<div className="row spread">
				<div className="eyebrow">{t("Your adventure")} / Budapest</div>
				<button type="button" onClick={() => mode(!simple)}>
					{simple ? t("Quest view") : t("Itinerary view")}
				</button>
			</div>
			<h1>{t("City Park, Budapest")}</h1>
			<button type="button" className="readJournal" onClick={journal}>
				{t("Travel journal")}
			</button>
			{!simple && (
				<div className="row identity">
					{b.avatar !== null && <Portrait index={b.avatar} />}
					<strong>{t(b.primary)}</strong>
					<span>
						{a.done.length}/{all.length} {t("quests ·")} {earned.xp} XP
					</span>
					<span>{earned.badges.map(t).join(" · ")}</span>
				</div>
			)}
			<div className="row">
				{p.map((d, i) => (
					<button
						type="button"
						key={d.date}
						aria-pressed={day === i}
						onClick={() => {
							open(i);
							pick(null);
						}}
					>
						{simple ? t("Day") : t("Chapter")} {i + 1} · {d.date} ·{" "}
						{d.stops.filter((s) => a.done.includes(s.id)).length}/
						{d.stops.length}
					</button>
				))}
			</div>
			<p>
				{next ? `${t("Next")} · ${t(places[next].name)}` : t("Day complete")} ·{" "}
				{t("From")} {t(places[b.origin].name)} · {t(b.pace)} ·{" "}
				{cash(total([chapter]), b, language)} {t("tickets")}
			</p>
			{b.notes && <p>{b.notes}</p>}
			<p className="muted">
				{t("Snapshot")} {checked} ·{" "}
				{t(
					"Verify hours, weather, access and prices before visiting. Outdoor stops are exterior views. Walking legs use estimated distances and buffers. No live routing.",
				)}
			</p>
			{preview ? (
				<section className="paper preview">
					<h2>
						{t("Preview ·")} {t(current(preview).label)}
					</h2>
					<p>
						{t("Group tickets")} {cash(total(p), b, language)} →{" "}
						{cash(total(route(preview)), current(preview).brief, language)}.{" "}
						{t("Locked and completed visits stay in place.")}
					</p>
					{route(preview).map((d) => (
						<div key={d.date}>
							<strong>{d.date}</strong>
							{d.stops.map((s) => (
								<p key={s.id}>
									{clock(s.start)} · {t(places[s.id].name)} · {s.walk}{" "}
									{t("min walk")} {all.includes(s.id) ? "" : " · " + t("new")}
								</p>
							))}
						</div>
					))}
					<p>
						{t("Removed ·")}{" "}
						{all
							.filter((id) => !keys(route(preview)).includes(id))
							.map((i) => t(places[i].name))
							.join(", ") || t("None")}
					</p>
					<button
						type="button"
						className="primary"
						onClick={() => {
							save(preview);
							propose(null);
							pick(null);
							open(0);
						}}
					>
						{t("Apply revision")}
					</button>
					<button type="button" onClick={() => propose(null)}>
						{t("Keep original")}
					</button>
				</section>
			) : (
				<>
					<div className="row tools">
						<button
							type="button"
							onClick={() =>
								apply(
									{ rain: true },
									"Rain · prefer indoor stops, even if the day gets shorter",
								)
							}
						>
							{t("What if it rains?")}
						</button>
						<button
							type="button"
							onClick={() =>
								apply(
									{
										closed: ids.filter(
											(i) =>
												places[i].huf > 0 &&
												!locked.includes(i) &&
												!b.must.includes(i),
										),
									},
									"Spend less · keep only required or protected tickets",
								)
							}
						>
							{t("Spend less")}
						</button>
						<button type="button" onClick={edit}>
							{t("Change preferences")}
						</button>
						<button
							type="button"
							disabled={a.history.length < 2}
							onClick={() => {
								try {
									save(undo(a));
									open(0);
									pick(null);
								} catch (e) {
									say(message(e));
								}
							}}
						>
							{t("Undo revision")}
						</button>
						<button
							type="button"
							onClick={() =>
								download(
									p.map((d) => ({
										date: d.date,
										stops: d.stops.map((s) => ({
											name: places[s.id].name,
											time: clock(s.start),
											source: places[s.id].source,
										})),
									})),
								)
							}
						>
							{t("Export route only")}
						</button>
					</div>
					<Budget a={a} b={b} p={p} save={save} />
					<div className="split">
						<div className="timeline">
							<h2>{simple ? t("Stops") : `${t("Chapter")} ${day + 1}`}</h2>
							{chapter.stops.map((s, i) => (
								<article
									key={s.id}
									className={s.id === focus ? "selected" : ""}
								>
									<small>
										{s.walk} {t("min walk · ~")}
										{s.metres} m{" "}
										{s.breakMinutes > 0 &&
											" · " +
												s.breakMinutes +
												" min " +
												(s.breakMinutes >= 40 ? t("meal & rest") : t("buffer"))}
									</small>
									<button
										type="button"
										className="stop"
										aria-pressed={s.id === focus}
										onClick={() => pick(s.id)}
									>
										<b>{a.done.includes(s.id) ? "✓" : i + 1}</b>
										<span>
											{t(places[s.id].name)}
											<small>
												{clock(s.start)}–{clock(s.end)} ·{" "}
												{cash(s.cost, b, language)}{" "}
												{a.locked.includes(s.id) && " · " + t("locked")}
											</small>
										</span>
									</button>
									<div className="row mini">
										<button
											type="button"
											disabled={a.done.includes(s.id)}
											onClick={() =>
												save({ ...a, locked: toggle(a.locked, s.id) })
											}
										>
											{a.locked.includes(s.id) ? t("Unlock") : t("Lock")}
										</button>
										<button
											type="button"
											disabled={locked.includes(s.id) || !i}
											aria-label={`${t("Move earlier")} ${t(places[s.id].name)}`}
											onClick={() => move(i, -1)}
										>
											↑
										</button>
										<button
											type="button"
											disabled={
												locked.includes(s.id) || i === chapter.stops.length - 1
											}
											aria-label={`${t("Move later")} ${t(places[s.id].name)}`}
											onClick={() => move(i, 1)}
										>
											↓
										</button>
										<button
											type="button"
											disabled={locked.includes(s.id) || b.must.includes(s.id)}
											onClick={() =>
												manual(
													order[day].filter((id) => id !== s.id),
													`Skip ${places[s.id].name}`,
												)
											}
										>
											{t("Skip")}
										</button>
									</div>
								</article>
							))}
							<details>
								<summary>
									{t("Side quests ·")} {remaining.length}
								</summary>
								{remaining.map((id) => (
									<div className="row" key={id}>
										<button type="button" onClick={() => pick(id)}>
											{t(places[id].name)}
										</button>
										<button
											type="button"
											onClick={() =>
												manual([...order[day], id], `Add ${places[id].name}`)
											}
										>
											{t("Add")}
										</button>
									</div>
								))}
							</details>
						</div>
						<div>
							{!simple && (
								<MapView
									route={order[day]}
									origin={b.origin}
									done={a.done}
									active={focus}
									select={pick}
								/>
							)}
							<article className="paper guide">
								<div className="eyebrow">
									{index < 0 ? t("Nearby") : `${t("Stop")} ${index + 1}`} ·{" "}
									{place.indoor ? t("Indoor") : t("Outdoor")}
								</div>
								<h2>{t(place.name)}</h2>
								<p>
									{t(place.hours)} ·{" "}
									{place.huf
										? `${place.huf} ${t("HUF each")}`
										: t("No admission planned")}
								</p>
								<div className="row">
									<a href={place.source} target="_blank" rel="noreferrer">
										{t("Visitor source ↗")}
									</a>
									{place.schedule && (
										<a href={place.schedule} target="_blank" rel="noreferrer">
											{t("Hours ↗")}
										</a>
									)}
									{place.tickets && (
										<a href={place.tickets} target="_blank" rel="noreferrer">
											{t("2027 tickets ↗")}
										</a>
									)}
									<a
										href={`https://www.wikidata.org/wiki/${place.item}`}
										target="_blank"
										rel="noreferrer"
									>
										{t("Coordinates ↗")}
									</a>
									<a
										href={
											"https://www.openstreetmap.org/?mlat=" +
											place.lat +
											"&mlon=" +
											place.lon +
											"#map=17/" +
											place.lat +
											"/" +
											place.lon
										}
										target="_blank"
										rel="noreferrer"
									>
										{t("Open map ↗")}
									</a>
								</div>
								{!simple && (
									<p>
										{place.tags.includes(b.primary)
											? t("A match for your class.") + " "
											: ""}
										{t("Optional ·")} {t(place.challenge)}
									</p>
								)}
								{a.done.includes(focus) ? (
									<div className="callout">
										<strong>{t("Discovery unlocked")}</strong>
										<p>{t(place.fact)}</p>
										{window.speechSynthesis && (
											<button
												type="button"
												onClick={() => {
													const voice = speechSynthesis
														.getVoices()
														.find(
															(v) =>
																v.localService && v.lang.startsWith(language),
														);
													if (!voice) {
														say("No local English voice available.");
														return;
													}
													speechSynthesis.cancel();
													const u = new SpeechSynthesisUtterance(t(place.fact));
													u.voice = voice;
													speechSynthesis.speak(u);
												}}
											>
												{t("Listen locally")}
											</button>
										)}
									</div>
								) : (
									index >= 0 && (
										<div className="row">
											<button
												className="primary"
												type="button"
												onClick={() => finish(focus)}
											>
												{t("Mark visited")}
											</button>
											<button type="button" onClick={locate}>
												{t("Check location once")}
											</button>
										</div>
									)
								)}
								{index >= 0 && (
									<>
										<label>
											{t("Private note")}
											<textarea
												aria-describedby="journal-hint"
												name="note"
												maxLength={500}
												value={a.notes[focus] ?? ""}
												onChange={(e) =>
													save({
														...a,
														notes: { ...a.notes, [focus]: e.target.value },
													})
												}
											/>
										</label>
										<small id="journal-hint">
											{t(
												"Keep this moment. At the end of your trip, download your notes, memories and ratings as a private PDF journal.",
											)}
										</small>
										{!locked.includes(focus) && (
											<details>
												<summary>{t("Replace this stop")}</summary>
												<button
													type="button"
													onClick={() =>
														apply(
															{ closed: [focus] },
															"Closure · find another feasible route",
														)
													}
												>
													{t("Venue closed")}
												</button>
												{remaining.map((id) => (
													<button
														type="button"
														key={id}
														onClick={() =>
															manual(
																order[day].map((i) => (i === focus ? id : i)),
																`Swap for ${places[id].name}`,
															)
														}
													>
														{t(places[id].name)}
													</button>
												))}
											</details>
										)}
									</>
								)}
							</article>
						</div>
					</div>
					<details>
						<summary>
							{t("Travel journal ·")} {a.done.length}
						</summary>
						{a.done.map((id) => (
							<article key={id}>
								<h3>{t(places[id].name)}</h3>
								<p>{t(places[id].fact)}</p>
								<p>{a.notes[id]}</p>
								<a href={places[id].source}>
									{t("Source ·")} {checked}
								</a>
							</article>
						))}
					</details>
					<details>
						<summary>
							{t("Route history ·")} {a.history.length}
						</summary>
						{a.history.map((h, i) => (
							<p
								key={JSON.stringify(
									a.history.slice(0, i + 1).map((r) => [r.label, r.order]),
								)}
							>
								{i + 1} · {t(h.label)} ·{" "}
								{h.order
									.flat()
									.map((id) => t(places[id].name))
									.join(" → ")}
							</p>
						))}
					</details>
				</>
			)}
			{error && (
				<div className="toast" role="status">
					{t(error)}{" "}
					<button type="button" onClick={() => say("")}>
						{t("Close")}
					</button>
				</div>
			)}
		</section>
	);
}
