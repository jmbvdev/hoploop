import { useEffect, useState, lazy, Suspense } from "react";
import {
	type Adventure,
	create,
	current,
	revise,
	validateSave,
} from "../travel/adventure.ts";
import { sample } from "../travel/brief.ts";
import { Account } from "./Account.tsx";
import { useLibrary } from "./useLibrary.ts";
import {
	type Session,
	post,
	read,
	write,
	download,
	publicDemo,
} from "./client.ts";
import {
	LanguageContext,
	useLanguage,
	type Language,
} from "../i18n/language.ts";
import { Icon } from "../ui/Icon.tsx";
import { Chooser, Avatar } from "../world/Chooser.tsx";
import { WorldJourney } from "../world/WorldJourney.tsx";
import { destination, type Role } from "../world/trip.ts";
const Journal = lazy(() =>
	import("../journey/Journal.tsx").then((m) => ({ default: m.Journal })),
);
const Setup = lazy(() =>
	import("../setup/Setup.tsx").then((m) => ({ default: m.Setup })),
);
const Journey = lazy(() =>
	import("../journey/Journey.tsx").then((m) => ({ default: m.Journey })),
);
const Destination = lazy(() =>
	import("../world/Destination.tsx").then((m) => ({ default: m.Destination })),
);
const CityJourney = lazy(() =>
	import("../world/CityJourney.tsx").then((m) => ({ default: m.CityJourney })),
);
type Page =
	| "journal"
	| "destination"
	| "library"
	| "home"
	| "setup"
	| "demo"
	| "trip"
	| "edit"
	| "account"
	| "recruit";
const invitation = publicDemo
	? ""
	: (location.hash.match(/^#invite=([\w-]{43})$/)?.[1] ?? "");
if (invitation) history.replaceState(null, "", "/");
export function App() {
	const [language, change] = useState<Language>(() =>
		read("hop.language", navigator.language.startsWith("es") ? "es" : "en"),
	);
	useEffect(() => {
		document.documentElement.lang = language;
		document.title =
			language === "es"
				? "Hoploop · Aventuras de viaje"
				: "Hoploop · Travel adventures";
		write("hop.language", language);
	}, [language]);
	const [session, set] = useState<Session | null>(null),
		[ready, start] = useState(false),
		[online, connect] = useState(navigator.onLine);
	useEffect(() => {
		const up = () => connect(true),
			down = () => connect(false);
		window.addEventListener("online", up);
		window.addEventListener("offline", down);
		if (online && !publicDemo)
			post<Session>("session")
				.then(set)
				.catch(down)
				.finally(() => start(true));
		else start(true);
		return () => {
			window.removeEventListener("online", up);
			window.removeEventListener("offline", down);
		};
	}, [online]);
	const space = publicDemo
		? "public-demo"
		: (session?.space ?? read("hop.space", "guest"));
	if (!ready) return <p>Hoploop…</p>;
	return (
		<LanguageContext.Provider value={language}>
			<Workspace
				change={change}
				key={space}
				session={session}
				update={set}
				online={online}
				space={space}
			/>
		</LanguageContext.Provider>
	);
}
function Workspace({
	change,
	space,
	session,
	update,
	online,
}: {
	change: (language: Language) => void;
	space: string;
	session: Session | null;
	update: (s: Session) => void;
	online: boolean;
}) {
	const { t, language } = useLanguage();
	const [role, choose] = useState<Role>("Explorer");
	const library = useLibrary(space, !!session?.name, online);
	const [page, show] = useState<Page>(invitation ? "setup" : "home"),
		[uid, select] = useState(""),
		[invite, setInvite] = useState(invitation);
	const [preview, propose] = useState<Adventure | null>(null);
	const [demo, saveDemo] = useState<Adventure>(() => {
		try {
			return validateSave(read(`hop.demo.${space}`, null));
		} catch {
			return create({ ...sample, must: ["heroes"] }, [
				{
					date: sample.start,
					stops: [
						{
							id: "heroes",
							start: 570,
							end: 590,
							metres: 0,
							walk: 0,
							cost: 0,
							breakMinutes: 0,
						},
						{
							id: "hall",
							start: 604,
							end: 619,
							metres: 217,
							walk: 4,
							cost: 0,
							breakMinutes: 10,
						},
						{
							id: "roof",
							start: 637,
							end: 662,
							metres: 462,
							walk: 8,
							cost: 0,
							breakMinutes: 10,
						},
						{
							id: "zoom",
							start: 672,
							end: 742,
							metres: 0,
							walk: 0,
							cost: 1340,
							breakMinutes: 10,
						},
					],
				},
			]);
		}
	});
	useEffect(() => {
		write("hop.space", space);
	}, [space]);
	const selected = library.entries.find((e) => e.trip.uid === uid)?.trip;
	const world = selected && "country" in selected ? selected : null;
	const active = selected && "history" in selected ? selected : demo;
	function go(to: Page) {
		show(to);
		propose(null);
		window.scrollTo(0, 0);
		document.querySelector("main")?.focus();
	}
	function openJournal(id: string) {
		select(id);
		go("journal");
	}
	function view(id: string) {
		select(id);
		go(id ? "trip" : "demo");
	}
	function save(trip: Adventure) {
		if (uid) library.save(trip);
		else {
			saveDemo(trip);
			write(`hop.demo.${space}`, trip);
		}
	}
	return (
		<>
			<div className={page === "home" ? "screen home" : "screen"}>
				<header>
					<button type="button" className="brand" onClick={() => go("home")}>
						<img src="/mark.svg" height="42" width="42" alt="" />
						hoploop
					</button>
					<nav className="row">
						<button
							type="button"
							aria-label={t("My trips")}
							title={t("My trips")}
							onClick={() => go("library")}
						>
							<Icon name="book" />
							<span>{t("My trips")}</span>
						</button>
						<fieldset className="language" aria-label={t("Language")}>
							<Icon name="globe" />
							{(["es", "en"] as const).map((lang) => (
								<button
									type="button"
									key={lang}
									lang={lang}
									aria-label={lang === "es" ? "Español" : "English"}
									aria-pressed={lang === language}
									onClick={() => change(lang)}
								>
									{lang.toUpperCase()}
								</button>
							))}
						</fieldset>
						{!publicDemo && (
							<button
								type="button"
								className="account"
								aria-label={session?.name ?? t("Sign in")}
								title={session?.name ?? t("Sign in")}
								onClick={() => go("account")}
							>
								<Icon name="user" />
								<span>{session?.name ?? t("Sign in")}</span>
							</button>
						)}
					</nav>
				</header>
				<main tabIndex={-1}>
					{!online && (
						<p className="callout" role="status">
							{t("Offline · saved snapshot only. Changes stay on this device.")}
						</p>
					)}
					{library.status && <p role="status">{t(library.status)}</p>}
					{library.conflict && (
						<div className="callout">
							{t("Different edits found. Sync paused.")}{" "}
							<button
								type="button"
								onClick={() =>
									download(
										library.entries.find(
											(e) => e.trip.uid === library.conflict?.trip.uid,
										)?.trip,
									)
								}
							>
								{t("Export private backup")}
							</button>
							<button type="button" onClick={library.fork}>
								{t("Keep both as separate trips")}
							</button>
							<button type="button" onClick={library.resolve}>
								{t("Discard device changes and use server copy")}
							</button>
						</div>
					)}
					<Suspense fallback={<p role="status">{t("Loading…")}</p>}>
						{page === "home" && (
							<Chooser
								role={role}
								choose={choose}
								next={() => go("destination")}
							/>
						)}
						{page === "destination" && (
							<Destination
								role={role}
								back={() => go("home")}
								guide={() => go("setup")}
								start={(trip) => {
									library.save(trip);
									view(trip.uid);
								}}
							/>
						)}
						{page === "library" && (
							<section className="paper planner library">
								<div className="row spread">
									<h1>{t("My trips")}</h1>
									<button
										className="primary"
										type="button"
										onClick={() => go("home")}
									>
										{t("New trip")}
									</button>
								</div>
								{library.entries.length ? (
									<>
										<h2>{t("Saved adventures")}</h2>
										{library.entries.map(({ trip }) => {
											const global = "country" in trip;
											return (
												<div className="savedRow" key={trip.uid}>
													<button
														className="saved"
														type="button"
														onClick={() => view(trip.uid)}
													>
														<Avatar role={global ? trip.role : "Explorer"} />
														<span>
															{global
																? trip.day
																	? t(trip.city)
																	: destination(trip, language)
																: "Budapest · " + current(trip).brief.start}
															<small>
																{global
																	? (trip.name || t(trip.role)) + " · "
																	: ""}
																{global
																	? trip.stops.filter((s) => s.done).length
																	: trip.done.length}{" "}
																{t("visited")}
															</small>
														</span>
														<Icon name="arrow" />
													</button>
													<button
														type="button"
														className="readJournal"
														onClick={() => openJournal(trip.uid)}
													>
														{t("Travel journal")}
													</button>
												</div>
											);
										})}
									</>
								) : (
									<p>
										{t(
											"Start by choosing a traveler or try the Budapest walk.",
										)}
									</p>
								)}
								<div className="guideLink">
									<h2>{t("Budapest walking guide")}</h2>
									<p>
										{t(
											"Explore City Park with walking times and a ticket budget.",
										)}
									</p>
									<div className="row">
										<button type="button" onClick={() => view("")}>
											<Icon name="play" />
											{t("Play sample")}
										</button>
										<button type="button" onClick={() => go("setup")}>
											{t("Plan a walk in Budapest")}
										</button>
									</div>
									{!publicDemo && session && (
										<small>
											{session.credits} {t("free plans left")}
										</small>
									)}
								</div>
							</section>
						)}
						{page === "journal" && (
							<Journal
								key={uid}
								trip={selected ?? demo}
								back={() => view(uid)}
								save={(trip) => {
									if (uid) library.save(trip);
									else if ("history" in trip) save(trip);
								}}
							/>
						)}
						{page === "trip" && world?.day && (
							<CityJourney
								key={world.uid}
								trip={world}
								day={world.day}
								save={library.save}
								journal={() => openJournal(uid)}
							/>
						)}
						{page === "trip" && world && !world.day && (
							<WorldJourney
								key={world.uid}
								trip={world}
								save={library.save}
								journal={() => openJournal(uid)}
							/>
						)}
						{(page === "setup" || page === "edit") && (
							<Setup
								space={space}
								initial={page === "edit" ? current(active).brief : undefined}
								invite={invite}
								session={session}
								launch={(brief, plan, s) => {
									if (page === "edit") {
										if (
											active.expenses.length &&
											brief.currency !== current(active).brief.currency
										)
											throw Error(
												"Keep the original currency while expenses exist.",
											);
										const next = revise(
											active,
											brief,
											{},
											"Updated preferences",
										);
										view(uid);
										propose(next);
										return;
									}
									const a = create(brief, plan);
									library.save(a);
									if (s) {
										update(s);
										setInvite("");
									}
									view(a.uid);
								}}
							/>
						)}
						{(page === "demo" || (page === "trip" && !world)) && (
							<Journey
								journal={() => openJournal(uid)}
								key={active.uid}
								a={active}
								demo={!uid}
								save={save}
								edit={() => go("edit")}
								preview={preview}
								propose={propose}
							/>
						)}
						{!publicDemo && (page === "account" || page === "recruit") && (
							<Account
								key={page}
								session={session}
								update={update}
								clear={library.clear}
								pending={library.entries.some((e) => e.dirty)}
								recruit={page === "recruit"}
							/>
						)}
					</Suspense>
				</main>
			</div>
			<footer>
				<span>Hoploop</span>
				{page !== "library" && (
					<button type="button" onClick={() => view("")}>
						{t("Play sample")}
					</button>
				)}
				{!publicDemo && (
					<button type="button" onClick={() => go("recruit")}>
						{t("Are you a recruiter? Request private demo access")}
					</button>
				)}
				{publicDemo && (
					<details>
						<summary>{t("Clear saved trips")}</summary>
						<p>
							{t(
								"This removes your trips, notes, progress and draft from this browser.",
							)}
						</p>
						<button
							type="button"
							onClick={() => {
								library.clear();
								location.reload();
							}}
						>
							{t("Delete all demo data")}
						</button>
					</details>
				)}
				<details>
					<summary>{t("Privacy & sources")}</summary>
					<p>
						{t(
							publicDemo
								? "Your trips and notes stay in this browser. Clear saved trips to remove them."
								: "Your trips stay in this browser and on the local server. Delete your data from your account.",
						)}{" "}
						{t(
							"Opening Maps shares your search with Google. The Budapest guide uses Wikidata coordinates (CC0), checked on 30 December 2026. XP has no monetary value.",
						)}
					</p>
				</details>
			</footer>
		</>
	);
}
