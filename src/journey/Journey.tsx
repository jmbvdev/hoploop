import { useState, useEffect } from "react";
import {
	awards,
	complete,
	current,
	revise,
	route,
	undo,
	type Adventure,
} from "../travel/adventure.ts";
import { type Id, ids, places, checked } from "../travel/catalog.ts";
import { clock } from "../travel/brief.ts";
import { distance, keys, sequence, total } from "../travel/plan.ts";
import { download, message, toggle } from "../app/client.ts";
import { Portrait } from "../ui/Portrait.tsx";
import { MapView } from "./Map.tsx";
import { Budget, cash } from "./Budget.tsx";
export function Journey({
	a,
	save,
	edit,
	preview,
	propose,
	demo,
}: {
	a: Adventure;
	save: (a: Adventure) => void;
	edit: () => void;
	preview: Adventure | null;
	propose: (v: Adventure | null) => void;
	demo: boolean;
}) {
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
						? "Near this stop. Confirm your visit manually."
						: "Location is inconclusive. Manual check-in is always available.",
				);
			},
			() => say("Location unavailable. Complete manually."),
			{ timeout: 8000, maximumAge: 0 },
		);
	}
	return (
		<section className="journey">
			<div className="row spread">
				<div className="eyebrow">
					{demo ? "Sample adventure · precomputed" : "Your adventure"} /
					Budapest
				</div>
				<button type="button" onClick={() => mode(!simple)}>
					{simple ? "Quest view" : "Itinerary view"}
				</button>
			</div>
			<h1>City Park, Budapest</h1>
			{!simple && (
				<div className="row identity">
					{b.avatar !== null && <Portrait index={b.avatar} />}
					<strong>{b.primary}</strong>
					<span>
						{a.done.length}/{all.length} quests · {earned.xp} XP
					</span>
					<span>{earned.badges.join(" · ")}</span>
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
						{simple ? "Day" : "Chapter"} {i + 1} · {d.date} ·{" "}
						{d.stops.filter((s) => a.done.includes(s.id)).length}/
						{d.stops.length}
					</button>
				))}
			</div>
			<p>
				{next ? `Next · ${places[next].name}` : "Day complete"} · From{" "}
				{places[b.origin].name} · {b.pace} · {cash(total([chapter]), b)} tickets
			</p>
			{b.notes && <p>{b.notes}</p>}
			<p className="muted">
				Snapshot {checked} · Verify hours, weather, access and prices before
				visiting. Outdoor stops are exterior views. Walking legs use estimated
				distances and buffers. No live routing.
			</p>
			{preview ? (
				<section className="paper preview">
					<h2>Preview · {current(preview).label}</h2>
					<p>
						Group tickets {cash(total(p), b)} →{" "}
						{cash(total(route(preview)), current(preview).brief)}. Locked and
						completed visits stay in place.
					</p>
					{route(preview).map((d) => (
						<div key={d.date}>
							<strong>{d.date}</strong>
							{d.stops.map((s) => (
								<p key={s.id}>
									{clock(s.start)} · {places[s.id].name} · {s.walk} min walk{" "}
									{all.includes(s.id) ? "" : " · new"}
								</p>
							))}
						</div>
					))}
					<p>
						Removed ·{" "}
						{all
							.filter((id) => !keys(route(preview)).includes(id))
							.map((i) => places[i].name)
							.join(", ") || "None"}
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
						Apply revision
					</button>
					<button type="button" onClick={() => propose(null)}>
						Keep original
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
							What if it rains?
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
							Spend less
						</button>
						<button type="button" onClick={edit}>
							Change preferences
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
							Undo revision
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
							Export route only
						</button>
					</div>
					<Budget a={a} b={b} p={p} save={save} />
					<div className="split">
						<div className="timeline">
							<h2>{simple ? "Stops" : `Chapter ${day + 1}`}</h2>
							{chapter.stops.map((s, i) => (
								<article
									key={s.id}
									className={s.id === focus ? "selected" : ""}
								>
									<small>
										{s.walk} min walk · ~{s.metres} m{" "}
										{s.breakMinutes > 0 &&
											" · " +
												s.breakMinutes +
												" min " +
												(s.breakMinutes >= 40 ? "meal & rest" : "buffer")}
									</small>
									<button
										type="button"
										className="stop"
										aria-pressed={s.id === focus}
										onClick={() => pick(s.id)}
									>
										<b>{a.done.includes(s.id) ? "✓" : i + 1}</b>
										<span>
											{places[s.id].name}
											<small>
												{clock(s.start)}–{clock(s.end)} · {cash(s.cost, b)}{" "}
												{a.locked.includes(s.id) && " · locked"}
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
											{a.locked.includes(s.id) ? "Unlock" : "Lock"}
										</button>
										<button
											type="button"
											disabled={locked.includes(s.id) || !i}
											aria-label={`Move earlier ${places[s.id].name}`}
											onClick={() => move(i, -1)}
										>
											↑
										</button>
										<button
											type="button"
											disabled={
												locked.includes(s.id) || i === chapter.stops.length - 1
											}
											aria-label={`Move later ${places[s.id].name}`}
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
											Skip
										</button>
									</div>
								</article>
							))}
							<details>
								<summary>Side quests · {remaining.length}</summary>
								{remaining.map((id) => (
									<div className="row" key={id}>
										<button type="button" onClick={() => pick(id)}>
											{places[id].name}
										</button>
										<button
											type="button"
											onClick={() =>
												manual([...order[day], id], `Add ${places[id].name}`)
											}
										>
											Add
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
									{index < 0 ? "Nearby" : `Stop ${index + 1}`} ·{" "}
									{place.indoor ? "Indoor" : "Outdoor"}
								</div>
								<h2>{place.name}</h2>
								<p>
									{place.hours} ·{" "}
									{place.huf ? `${place.huf} HUF each` : "No admission planned"}
								</p>
								<div className="row">
									<a href={place.source} target="_blank" rel="noreferrer">
										Visitor source ↗
									</a>
									{place.schedule && (
										<a href={place.schedule} target="_blank" rel="noreferrer">
											Hours ↗
										</a>
									)}
									{place.tickets && (
										<a href={place.tickets} target="_blank" rel="noreferrer">
											2027 tickets ↗
										</a>
									)}
									<a
										href={`https://www.wikidata.org/wiki/${place.item}`}
										target="_blank"
										rel="noreferrer"
									>
										Coordinates ↗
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
										Open map ↗
									</a>
								</div>
								{!simple && (
									<p>
										{place.tags.includes(b.primary)
											? "A match for your class. "
											: ""}
										Optional · {place.challenge}
									</p>
								)}
								{a.done.includes(focus) ? (
									<div className="callout">
										<strong>Discovery unlocked</strong>
										<p>{place.fact}</p>
										{window.speechSynthesis && (
											<button
												type="button"
												onClick={() => {
													const voice = speechSynthesis
														.getVoices()
														.find(
															(v) => v.localService && v.lang.startsWith("en"),
														);
													if (!voice) {
														say("No local English voice available.");
														return;
													}
													speechSynthesis.cancel();
													const u = new SpeechSynthesisUtterance(place.fact);
													u.voice = voice;
													speechSynthesis.speak(u);
												}}
											>
												Listen locally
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
												Mark visited
											</button>
											<button type="button" onClick={locate}>
												Check location once
											</button>
										</div>
									)
								)}
								{index >= 0 && (
									<>
										<label>
											Private note
											<textarea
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
										{!locked.includes(focus) && (
											<details>
												<summary>Replace this stop</summary>
												<button
													type="button"
													onClick={() =>
														apply(
															{ closed: [focus] },
															"Closure · find another feasible route",
														)
													}
												>
													Venue closed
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
														{places[id].name}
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
						<summary>Travel journal · {a.done.length}</summary>
						{a.done.map((id) => (
							<article key={id}>
								<h3>{places[id].name}</h3>
								<p>{places[id].fact}</p>
								<p>{a.notes[id]}</p>
								<a href={places[id].source}>Source · {checked}</a>
							</article>
						))}
					</details>
					<details>
						<summary>Route history · {a.history.length}</summary>
						{a.history.map((h, i) => (
							<p
								key={JSON.stringify(
									a.history.slice(0, i + 1).map((r) => [r.label, r.order]),
								)}
							>
								{i + 1} · {h.label} ·{" "}
								{h.order
									.flat()
									.map((id) => places[id].name)
									.join(" → ")}
							</p>
						))}
					</details>
				</>
			)}
			{error && (
				<div className="toast" role="status">
					{error}{" "}
					<button type="button" onClick={() => say("")}>
						Close
					</button>
				</div>
			)}
		</section>
	);
}
