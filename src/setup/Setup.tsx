import { useLanguage } from "../i18n/language.ts";
import { publicDemo } from "../app/client.ts";
import { hints as extractHints } from "./hints.ts";
import { useState, useRef, useEffect } from "react";
import { type Brief, sample, briefSchema, clock } from "../travel/brief.ts";
import type { Suggestion } from "../travel/ai.ts";
import { classes, ids, places } from "../travel/catalog.ts";
import { plan, type Plan, affinity } from "../travel/plan.ts";
import {
	post,
	read,
	write,
	message,
	toggle,
	type Session,
} from "../app/client.ts";
import { Portrait } from "../ui/Portrait.tsx";
const hints = [
	"Markets and cafés",
	"Buildings and details",
	"City icons",
	"Views and reflections",
	"Room to roam",
	"Museums and stories",
	"Evening events",
	"Gardens and green spaces",
];
const steps = ["Character", "Trip", "Budget", "Review"];
type Speech = {
	start: () => void;
	abort: () => void;
	processLocally?: boolean;
	lang: string;
	onresult: (e: { results: { 0: { 0: { transcript: string } } } }) => void;
	onerror: () => void;
	onend: () => void;
};
const speechWindow = window as unknown as {
	SpeechRecognition?: new () => Speech;
	webkitSpeechRecognition?: new () => Speech;
};
const recognition =
	speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
function Money({
	value,
	set,
	currency,
	label,
}: {
	value: number;
	set: (v: number) => void;
	currency: string;
	label: string;
}) {
	const factor = currency === "EUR" ? 100 : 1;
	return (
		<label>
			{label} · {currency}
			<input
				name={label}
				type="number"
				step={1 / factor}
				min="0"
				max={100000000 / factor}
				value={value / factor || ""}
				placeholder="0"
				onChange={(e) => set(Math.round(Number(e.target.value) * factor))}
			/>
		</label>
	);
}
export function Setup({
	session,
	launch,
	initial,
	space,
	invite,
}: {
	session: Session | null;
	launch: (b: Brief, p: Plan, s?: Session) => void;
	initial?: Brief;
	space: string;
	invite: string;
}) {
	const { t, language } = useLanguage();
	const draftKey = `hop.draft.v1.${space}`;
	const [b, set] = useState<Brief>(
		() =>
			initial ??
			read(draftKey, {
				...sample,
				start: "",
				end: "",
				budget: 0,
				primary: "Wanderer",
				must: [],
				avatar: null,
				interests: [],
				reserves: { ...sample.reserves, Food: null },
			}),
	);
	const [step, go] = useState(0),
		[text, edit] = useState(""),
		[status, say] = useState(""),
		[loading, wait] = useState(false),
		[listening, listen] = useState(false);
	const [suggestions, show] = useState<Suggestion | null>(null);
	const mic = useRef<Speech | null>(null),
		key = useRef(crypto.randomUUID());
	useEffect(
		() => () => {
			mic.current?.abort();
		},
		[],
	);
	function update(patch: Partial<Brief>) {
		const next = { ...b, ...patch };
		set(next);
		key.current = crypto.randomUUID();
		if (!initial && !write(draftKey, next))
			say("Unable to save this draft locally.");
	}
	function speak() {
		if (listening) {
			mic.current?.abort();
			return;
		}
		if (!recognition) return;
		const input = new recognition();
		if (!("processLocally" in input)) {
			say("Private dictation is unavailable. Please type instead.");
			return;
		}
		mic.current = input;
		input.processLocally = true;
		input.lang = language === "es" ? "es-ES" : "en-US";
		input.onresult = (e) =>
			edit((t) =>
				[t, e.results[0][0].transcript].join(" ").trim().slice(0, 500),
			);
		input.onerror = () =>
			say("Microphone denied or local speech pack unavailable. Type instead.");
		input.onend = () => listen(false);
		try {
			input.start();
			listen(true);
		} catch {
			say("Local speech is unavailable. Type instead.");
		}
	}
	async function extract() {
		if (publicDemo || !session?.ai) {
			show(extractHints(text));
			return;
		}
		wait(true);
		say("");
		try {
			const response = await post<{ draft: Suggestion }>("extract", text);
			show(response.draft);
		} catch (e) {
			say(message(e));
		} finally {
			wait(false);
		}
	}
	function apply(s: Suggestion) {
		if (!s.city) {
			say("Please confirm Budapest. Other destinations are not covered.");
			return;
		}
		update({
			...(s.start ? { start: s.start } : {}),
			...(s.end ? { end: s.end } : {}),
			...(s.people
				? { people: s.people, party: s.people === 1 ? "Solo" : "Custom" }
				: {}),
			...(s.pace ? { pace: s.pace } : {}),
			...(s.currency && s.budget !== null
				? {
						budget: Math.round(s.budget * (s.currency === "EUR" ? 100 : 1)),
						currency: s.currency,
						reserves: {
							Food: null,
							Transport: null,
							Accommodation: null,
							Flights: null,
						},
					}
				: {}),
			...(s.interests.length
				? { primary: s.interests[0], interests: s.interests.slice(1) }
				: {}),
		});
		show(null);
		say("Review all defaults, amounts and exclusions before generating.");
	}
	const valid = briefSchema.safeParse(b);
	function move(n: number) {
		say("");
		go(n);
		window.scrollTo(0, 0);
	}
	async function generate(manual: boolean) {
		wait(true);
		try {
			const preview = plan(b);
			if (publicDemo || manual || initial) {
				launch(b, preview);
				return;
			}
			const result = await post<{ chapters: Plan; session: Session }>(
				"generate",
				{ brief: b, key: key.current, invite: invite || undefined },
			);
			launch(b, result.chapters, result.session);
		} catch (e) {
			say(message(e));
		} finally {
			wait(false);
		}
	}
	const factor = b.currency === "EUR" ? 100 : 1;
	return (
		<section className="paper setup">
			<div className="eyebrow">
				{t("Budapest / City Park · Step")} {step + 1} {t("of 4")}
			</div>
			<nav className="tabs">
				{steps.map((s, i) => (
					<button
						type="button"
						aria-current={i === step ? "step" : undefined}
						key={s}
						onClick={() => move(i)}
					>
						{t(s)}
					</button>
				))}
			</nav>
			{step === 0 && (
				<>
					<h1>{t("Choose your travel style")}</h1>
					<details>
						<summary>{t("Type or speak a request")}</summary>
						<p>
							{t("Only on-device dictation is allowed. No audio is saved.")}{" "}
							{publicDemo
								? t("Text is matched against keywords on your device.")
								: t("The optional local model sees only the text you submit.")}
						</p>
						<label>
							{t("Trip request")}
							<textarea
								name="request"
								value={text}
								maxLength={500}
								onChange={(e) => {
									edit(e.target.value);
									show(null);
								}}
								placeholder={t(
									"Budapest on 2027-01-15, €40 for museums and architecture…",
								)}
							/>
						</label>
						<div className="row">
							{recognition ? (
								<button type="button" onClick={speak}>
									{listening ? t("Stop recording") : t("Speak")}
								</button>
							) : (
								<span>{t("Dictation unavailable")}</span>
							)}
							<button
								type="button"
								disabled={loading || text.length < 5}
								onClick={extract}
							>
								{loading
									? t("Reading…")
									: session?.ai
										? t("Suggest fields")
										: t("Suggest fields without AI")}
							</button>
						</div>
						{!session?.ai && (
							<p>
								{t(
									"Basic keyword matching · use YYYY-MM-DD dates. Your text stays in this screen.",
								)}
							</p>
						)}
						{suggestions && (
							<div className="callout">
								<strong>{t("Suggested fields · check for mistakes")}</strong>
								{Object.entries(suggestions).map(([k, v]) => (
									<div key={k}>
										{t(k)} ·{" "}
										{Array.isArray(v)
											? v.map(t).join(", ")
											: typeof v === "string"
												? t(v)
												: (v ?? t("Unknown"))}
									</div>
								))}
								<button type="button" onClick={() => apply(suggestions)}>
									{t("Use suggestions and review")}
								</button>
							</div>
						)}
					</details>
					<div className="row">
						<button
							type="button"
							onClick={() => {
								update({ avatar: null, presentation: "" });
								move(1);
							}}
						>
							{t("Skip character")}
						</button>
						<span>{t("Cosmetic only")}</span>
					</div>
					<details>
						<summary>{t("Customize appearance")}</summary>
						<div className="avatars">
							{classes.map((name, i) => (
								<button
									key={t(name)}
									type="button"
									aria-label={`Avatar ${i + 1}`}
									aria-pressed={i === b.avatar}
									onClick={() => update({ avatar: i })}
								>
									<Portrait index={i} />
								</button>
							))}
						</div>
						<label>
							{t("Presentation · optional")}
							<input
								name="presentation"
								maxLength={40}
								list="styles"
								value={b.presentation}
								onChange={(e) => update({ presentation: e.target.value })}
							/>
							<datalist id="styles">
								{["Masculine", "Feminine", "Neutral"].map((s) => (
									<option key={s} value={s}>
										{t(s)}
									</option>
								))}
							</datalist>
						</label>
					</details>
					<h2>{t("Primary class")}</h2>
					<div className="classes">
						{classes.map((name, i) => (
							<button
								type="button"
								key={name}
								aria-pressed={name === b.primary}
								onClick={() => update({ primary: name })}
							>
								<Portrait index={i} />
								{t(name)}
								<small>{t(hints[i])}</small>
							</button>
						))}
					</div>
					<p className="callout">
						{ids.some((i) => places[i].tags.includes(b.primary))
							? t("Top match") +
								" · " +
								t(
									places[
										[...ids].sort((a, c) => affinity(b, c) - affinity(b, a))[0]
									].name,
								)
							: t(
									"No verified venues for this class yet. Explore the park with your secondary interests.",
								)}
					</p>
					<h3>{t("Other interests in your party")}</h3>
					<div className="row">
						{classes
							.filter((c) => c !== b.primary)
							.map((c) => (
								<button
									type="button"
									key={c}
									aria-pressed={b.interests.includes(c)}
									onClick={() => update({ interests: toggle(b.interests, c) })}
								>
									{t(c)}
								</button>
							))}
					</div>
				</>
			)}
			{step === 1 && (
				<>
					<h1>{t("When can you explore?")}</h1>
					<p>
						{t(
							"One or two days in Városliget. Times are local to Budapest, 06:00–22:00. Allow time to get to and from the park.",
						)}
					</p>
					<div className="grid">
						<label>
							{t("Party")}
							<select
								name="party"
								value={t(b.party)}
								onChange={(e) =>
									update({
										party: e.target.value as Brief["party"],
										people: e.target.value === "Solo" ? 1 : 2,
									})
								}
							>
								{["Solo", "Couple", "Friends", "Family", "Custom"].map((v) => (
									<option key={v} value={v}>
										{t(v)}
									</option>
								))}
							</select>
						</label>
						<label>
							{t("People")}
							<input
								name="people"
								type="number"
								disabled={["Solo", "Couple"].includes(b.party)}
								min="1"
								max="20"
								value={b.people}
								onChange={(e) => update({ people: Number(e.target.value) })}
							/>
						</label>
						{(["start", "end"] as const).map((k) => (
							<label key={k}>
								{k === "start" ? t("First day") : t("Last day")}
								<input
									name={k}
									type="date"
									value={b[k]}
									onChange={(e) =>
										update({
											[k]: e.target.value,
											...(k === "start" && !b.end
												? { end: e.target.value }
												: {}),
										})
									}
								/>
							</label>
						))}
						{(["arrival", "departure", "from", "to"] as const).map((k, i) => (
							<label key={k}>
								{t(["Arrival", "Departure", "Daily start", "Daily end"][i])}
								<input
									name={k}
									type="time"
									value={clock(b[k])}
									onChange={(e) => {
										const [h, m] = e.target.value.split(":").map(Number);
										if (Number.isFinite(m)) update({ [k]: h * 60 + m });
									}}
								/>
							</label>
						))}
						<label>
							{t("Starting point each day")}
							<select
								name="origin"
								value={b.origin}
								onChange={(e) =>
									update({ origin: e.target.value as Brief["origin"] })
								}
							>
								{ids.map((i) => (
									<option key={i} value={i}>
										{t(places[i].name)}
									</option>
								))}
							</select>
						</label>
						<label>
							{t("Pace")}
							<select
								name="pace"
								value={t(b.pace)}
								onChange={(e) =>
									update({ pace: e.target.value as Brief["pace"] })
								}
							>
								{["Relaxed", "Balanced", "Active"].map((i) => (
									<option key={i} value={i}>
										{t(i)}
									</option>
								))}
							</select>
						</label>
						<label>
							{t("Getting around")}
							<select
								name="walking"
								value={t(b.walking)}
								onChange={(e) =>
									update({ walking: e.target.value as Brief["walking"] })
								}
							>
								{["Walk", "Short legs", "Transit", "Step-free"].map((i) => (
									<option key={i} value={i}>
										{t(i)}
									</option>
								))}
							</select>
						</label>
					</div>
					<p>
						{t(
							"Short legs cap each estimate at 450 m. Transit and step-free access are not verified.",
						)}
					</p>
					{(["must", "avoid"] as const).map((k) => (
						<details key={k}>
							<summary>
								{k === "must" ? t("Must visit") : t("Avoid")} ({b[k].length})
							</summary>
							<div className="row">
								{ids.map((i) => (
									<button
										type="button"
										key={i}
										aria-pressed={b[k].includes(i)}
										onClick={() => update({ [k]: toggle(b[k], i) })}
									>
										{t(places[i].name)}
									</button>
								))}
							</div>
						</details>
					))}
					<label>
						{t("Diet, hotel or other notes · for your reference only")}
						<textarea
							name="notes"
							maxLength={400}
							value={b.notes}
							onChange={(e) => update({ notes: e.target.value })}
						/>
					</label>
				</>
			)}
			{step === 2 && (
				<>
					<h1>{t("Set a spending limit")}</h1>
					<p>
						{t(
							"Changing currency clears all amounts. Reserves use the same basis as the budget.",
						)}
					</p>
					<div className="grid">
						<label>
							{t("Currency")}
							<select
								name="currency"
								value={b.currency}
								onChange={(e) =>
									update({
										currency: e.target.value as Brief["currency"],
										budget: 0,
										reserves: {
											Food: null,
											Transport: null,
											Flights: null,
											Accommodation: null,
										},
									})
								}
							>
								<option>EUR</option>
								<option>HUF</option>
							</select>
						</label>
						<label>
							{t("Budget for")}
							<select
								name="basis"
								value={b.perPerson ? "Each person" : "Whole group"}
								onChange={(e) =>
									update({ perPerson: e.target.value === "Each person" })
								}
							>
								<option value="Whole group">{t("Whole group")}</option>
								<option value="Each person">{t("Each person")}</option>
							</select>
						</label>
					</div>
					<Money
						label={t("Budget")}
						value={b.budget}
						currency={b.currency}
						set={(budget) => update({ budget })}
					/>
					<input
						name="slider"
						type="range"
						aria-label={t("Budget slider")}
						min="0"
						max={Math.max(b.budget, b.currency === "EUR" ? 50000 : 180000)}
						step={factor}
						value={b.budget}
						onChange={(e) => update({ budget: Number(e.target.value) })}
					/>
					<label>
						<input
							type="checkbox"
							name="tickets"
							checked={b.includeTickets}
							onChange={(e) => update({ includeTickets: e.target.checked })}
						/>{" "}
						{t("Include paid activities")}
					</label>
					{(["Food", "Transport", "Accommodation", "Flights"] as const).map(
						(k) => (
							<div key={k} className="row">
								<label>
									<input
										type="checkbox"
										name={k}
										checked={b.reserves[k] !== null}
										onChange={(e) =>
											update({
												reserves: {
													...b.reserves,
													[k]: e.target.checked ? 0 : null,
												},
												paid: b.paid.filter((v) => v !== k),
											})
										}
									/>
									{t(k)}
								</label>
								{b.reserves[k] !== null ? (
									<Money
										label={t("Reserve for") + " " + t(k)}
										currency={b.currency}
										value={b.reserves[k] ?? 0}
										set={(v) => update({ reserves: { ...b.reserves, [k]: v } })}
									/>
								) : (
									(k === "Flights" || k === "Accommodation") && (
										<label>
											<input
												name={`${k}Paid`}
												type="checkbox"
												checked={b.paid.includes(k)}
												onChange={() => update({ paid: toggle(b.paid, k) })}
											/>
											{t("Already paid")}
										</label>
									)
								)}
							</div>
						),
					)}
				</>
			)}
			{step === 3 && (
				<>
					<h1>{t("Review your adventure")}</h1>
					<h3>
						Budapest · {b.start || t("Missing date")} — {b.end}
					</h3>
					<p>
						{t(b.party)} · {b.people} · {t(b.primary)} ·{" "}
						{b.interests.map(t).join(", ")} · {t(b.pace)} · {t(b.walking)}
					</p>
					<p>
						{t("Arrive")} {clock(b.arrival)} · {t("Leave")} {clock(b.departure)}{" "}
						· {t("Explore")} {clock(b.from)}–{clock(b.to)} {t("from")}{" "}
						{t(places[b.origin].name)}
					</p>
					<p>
						{t("Required ·")}{" "}
						{b.must.map((i) => t(places[i].name)).join(", ") || t("None")}
						<br />
						{t("Avoid ·")}{" "}
						{b.avoid.map((i) => t(places[i].name)).join(", ") || t("None")}
					</p>
					<strong>
						{b.budget / factor} {b.currency}{" "}
						{b.perPerson ? t("per person") : t("total")} ·{" "}
						{b.includeTickets
							? t("Paid activities allowed")
							: t("Free stops only")}
					</strong>
					{Object.entries(b.reserves).map(([k, v]) => (
						<div key={k}>
							{t(k)} ·{" "}
							{v === null
								? b.paid.some((i) => i === k)
									? t("Prepaid")
									: t("Excluded")
								: `${v / factor} ${t("reserved")}`}
						</div>
					))}
					<p>{b.notes}</p>
					<p>
						{t(
							"Walking estimates only. Exterior hours may be unknown. Check source links before travel. No booking.",
						)}
					</p>
					{!valid.success ? (
						<p role="alert">
							{valid.error.issues
								.map((i) =>
									t(
										i.code === "custom"
											? i.message
											: "Check your dates, group size and amounts.",
									),
								)
								.join(" · ")}
						</p>
					) : (
						<>
							<p>
								{initial
									? t("Preview changes before applying them.")
									: publicDemo
										? t(
												"Build your itinerary in this browser. No sign-in or AI requests.",
											)
										: invite
											? t("This will use one private invitation.")
											: t(
													"One successful server plan uses one credit. Edits and sample visits are free.",
												)}
							</p>
							<button
								type="button"
								className="primary"
								disabled={
									loading ||
									(!publicDemo && !initial && !invite && !session?.credits)
								}
								onClick={() => generate(false)}
							>
								{loading
									? t("Planning…")
									: initial
										? t("Preview changes")
										: t("Confirm and generate")}
							</button>
							{!initial && (
								<button
									type="button"
									onClick={() => {
										try {
											const p = plan(
												{ ...b, must: [] },
												{
													order:
														b.end === b.start
															? [b.must]
															: [b.must.slice(0, 1), b.must.slice(1)],
												},
											);
											launch(b, p);
										} catch {
											say(
												"For manual mode choose required stops in order, at least one per day. Check costs and times.",
											);
										}
									}}
								>
									{t("Manual · use required stops only")}
								</button>
							)}
						</>
					)}
				</>
			)}
			<p role="status">{t(status)}</p>
			<div className="row spread">
				{step > 0 && (
					<button type="button" onClick={() => move(step - 1)}>
						{t("Back")}
					</button>
				)}
				{step < 3 && (
					<button
						className="primary"
						type="button"
						onClick={() => move(step + 1)}
					>
						{t("Continue →")}
					</button>
				)}
			</div>
		</section>
	);
}
