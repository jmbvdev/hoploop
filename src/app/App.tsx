import { useEffect, useState } from "react";
import {
	type Adventure,
	create,
	current,
	revise,
	validateSave,
} from "../travel/adventure.ts";
import { sample } from "../travel/brief.ts";
import { Setup } from "../setup/Setup.tsx";
import { Journey } from "../journey/Journey.tsx";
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
type Page = "home" | "setup" | "demo" | "trip" | "edit" | "account" | "recruit";
const invitation = publicDemo
	? ""
	: (location.hash.match(/^#invite=([\w-]{43})$/)?.[1] ?? "");
if (invitation) history.replaceState(null, "", "/");
export function App() {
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
	if (!ready) return <p>Opening your map…</p>;
	return (
		<Workspace
			key={space}
			session={session}
			update={set}
			online={online}
			space={space}
		/>
	);
}
function Workspace({
	space,
	session,
	update,
	online,
}: {
	space: string;
	session: Session | null;
	update: (s: Session) => void;
	online: boolean;
}) {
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
	const active = library.entries.find((e) => e.trip.uid === uid)?.trip ?? demo;
	function go(to: Page) {
		show(to);
		propose(null);
		window.scrollTo(0, 0);
		document.querySelector("main")?.focus();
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
			<header>
				<button type="button" className="brand" onClick={() => go("home")}>
					<img src="/mark.svg" height="41" width="41" alt="" />
					hoploop
				</button>
				<nav className="row">
					<button type="button" onClick={() => view("")}>
						Try demo
					</button>
					{publicDemo ? (
						<button type="button" onClick={() => go("setup")}>
							Plan a trip
						</button>
					) : (
						<button type="button" onClick={() => go("account")}>
							{session?.name ?? "Sign in"}
						</button>
					)}
				</nav>
			</header>
			<main tabIndex={-1}>
				{!online && (
					<p className="callout" role="status">
						Offline · saved snapshot only. Changes stay on this device.
					</p>
				)}
				{library.status && <p role="status">{library.status}</p>}
				{library.conflict && (
					<div className="callout">
						Different edits found. Sync paused.{" "}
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
							Export private backup
						</button>
						<button type="button" onClick={library.fork}>
							Keep both as separate trips
						</button>
						<button type="button" onClick={library.resolve}>
							Discard device changes and use server copy
						</button>
					</div>
				)}
				{page === "home" && (
					<>
						<section className="hero">
							<div className="intro">
								<span className="tag">✦ &nbsp; Budapest edition</span>
								<h1>
									Turn your trip
									<br />
									into a <em>quest.</em>
								</h1>
								<p>
									Build a walking adventure around your time, interests and
									budget. Discover City Park one stop at a time.
								</p>
								<div className="row">
									<button
										className="primary"
										type="button"
										onClick={() => go("setup")}
									>
										Create adventure <span>→</span>
									</button>
									<button
										className="secondary"
										type="button"
										onClick={() => view("")}
									>
										Play sample
									</button>
								</div>
								<small>
									{publicDemo
										? "Free demo · Saved in this browser"
										: session
											? `${session.credits} free plans left`
											: "Manual mode"}{" "}
									· No card needed
								</small>
							</div>
							<div className="postcard">
								<img
									src="/budapest.svg"
									width="820"
									height="600"
									alt="Illustration of the Hungarian Parliament rising above the Danube"
								/>
								<div className="stamp">
									BUDAPEST<b>HU</b> CITY GUIDE
								</div>
							</div>
						</section>
						{library.entries.length > 0 && (
							<section>
								<h2>Saved adventures</h2>
								<div className="row">
									{library.entries.map(({ trip, dirty }) => (
										<button
											type="button"
											key={trip.uid}
											onClick={() => view(trip.uid)}
										>
											Budapest · {current(trip).brief.start} ·{" "}
											{trip.done.length} visited {dirty ? " · on device" : ""}
										</button>
									))}
								</div>
							</section>
						)}
						<section className="sample">
							<div className="row spread">
								<div>
									<div className="eyebrow">
										01 / Featured walk · Offline sample
									</div>
									<h2>The rooftops of City Park</h2>
								</div>
								<button type="button" onClick={() => view("")}>
									Explore chapter ↗
								</button>
							</div>
							<div className="trail">
								{[
									"Heroes’ Square",
									"Kunsthalle façade",
									"Roof garden",
									"Collection + ZOOM",
								].map((n, i) => (
									<div key={n}>
										<b>{i + 1}</b>
										{n}
									</div>
								))}
							</div>
							<p>
								4 stops · 09:30–12:22 · ~680 m walking · 4,900 HUF in tickets
							</p>
						</section>
					</>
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
								const next = revise(active, brief, {}, "Updated preferences");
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
				{(page === "demo" || page === "trip") && (
					<Journey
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
			</main>
			<footer>
				<span>Hoploop · Budapest, Hungary</span>
				{!publicDemo && (
					<button type="button" onClick={() => go("recruit")}>
						Are you a recruiter? Request private demo access
					</button>
				)}
				{publicDemo && (
					<details>
						<summary>Clear saved trips</summary>
						<p>
							This removes your trips, notes, progress and draft from this
							browser.
						</p>
						<button
							type="button"
							onClick={() => {
								library.clear();
								location.reload();
							}}
						>
							Delete all demo data
						</button>
					</details>
				)}
				<details>
					<summary>Privacy & sources</summary>
					<p>
						{publicDemo
							? "Your plans and notes stay in this browser. No accounts, live AI or cloud sync. Avoid sensitive information. Clear saved trips to remove your data. "
							: `Local prototype. Private notes, preferences and progress stay in
						your browser and local server. No audio or location history. Delete
						saved data under your account. `}
						Only open external links if you want to share a request with that
						site. See each stop for sources. Coordinates from Wikidata (CC0),
						checked 30 December 2026. XP has no monetary value.
					</p>
				</details>
			</footer>
		</>
	);
}
