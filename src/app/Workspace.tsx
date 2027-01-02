import { TripLibrary } from "../features/library/TripLibrary.tsx";
import { SiteFooter } from "./layout/SiteFooter.tsx";
import { useEffect, useState, lazy, Suspense } from "react";
import {
	type Adventure,
	create,
	current,
	revise,
} from "../domain/park-walk/adventure.ts";
import { Account } from "../features/account/Account.tsx";
import { useLibrary } from "../features/library/useLibrary.ts";
import { type Session, publicDemo } from "../shared/api.ts";
import { write } from "../shared/storage.ts";
import { useLanguage, type Language } from "../shared/i18n/language.ts";
import { SiteHeader } from "./layout/SiteHeader.tsx";
import { SyncNotice } from "../features/library/SyncNotice.tsx";
import { Chooser } from "../features/home/Chooser.tsx";
import { WorldJourney } from "../features/itinerary/WorldJourney.tsx";
import type { Role } from "../domain/city/trip.ts";

const Journal = lazy(() =>
	import("../features/journal/Journal.tsx").then((m) => ({
		default: m.Journal,
	})),
);
const Setup = lazy(() =>
	import("../features/park-walk/setup/Setup.tsx").then((m) => ({
		default: m.Setup,
	})),
);
const Journey = lazy(() =>
	import("../features/park-walk/journey/Journey.tsx").then((m) => ({
		default: m.Journey,
	})),
);
const Destination = lazy(() =>
	import("../features/planner/Destination.tsx").then((m) => ({
		default: m.Destination,
	})),
);
const CityJourney = lazy(() =>
	import("../features/itinerary/CityJourney.tsx").then((m) => ({
		default: m.CityJourney,
	})),
);

type Page =
	| "journal"
	| "destination"
	| "library"
	| "home"
	| "setup"
	| "trip"
	| "edit"
	| "account"
	| "recruit";

const invitation = publicDemo
	? ""
	: (location.hash.match(/^#invite=([\w-]{43})$/)?.[1] ?? "");
if (invitation) history.replaceState(null, "", "/");

export function Workspace({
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
	const { t } = useLanguage();
	const [role, choose] = useState<Role>("Explorer");
	const library = useLibrary(space, !!session?.name, online);
	const [page, setPage] = useState<Page>(invitation ? "setup" : "home");
	const [uid, setTripId] = useState("");
	const [invite, setInvite] = useState(invitation);
	const [preview, propose] = useState<Adventure | null>(null);
	useEffect(() => {
		write("hop.space", space);
	}, [space]);
	const selected = library.entries.find((e) => e.trip.uid === uid)?.trip;
	const world = selected && "country" in selected ? selected : null;
	const active = selected && "history" in selected ? selected : null;
	function go(to: Page) {
		setPage(to);
		propose(null);
		window.scrollTo(0, 0);
		document.querySelector("main")?.focus();
	}
	function openJournal(id: string) {
		setTripId(id);
		go("journal");
	}
	function view(id: string) {
		setTripId(id);
		go("trip");
	}
	return (
		<>
			<div className={page === "home" ? "screen home" : "screen"}>
				<SiteHeader
					accountName={session?.name}
					change={change}
					onHome={() => go("home")}
					onAccount={() => go("account")}
					onLibrary={() => go("library")}
				/>
				<main tabIndex={-1}>
					<SyncNotice online={online} library={library} />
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
							<TripLibrary
								entries={library.entries}
								credits={publicDemo ? undefined : session?.credits}
								newTrip={() => go("home")}
								planWalk={() => go("setup")}
								view={view}
								openJournal={openJournal}
							/>
						)}
						{page === "journal" && selected && (
							<Journal
								key={uid}
								trip={selected}
								back={() => view(uid)}
								save={library.save}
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
						{(page === "setup" || (page === "edit" && active)) && (
							<Setup
								space={space}
								initial={
									page === "edit" && active ? current(active).brief : undefined
								}
								invite={invite}
								session={session}
								launch={(brief, plan, s) => {
									if (page === "edit" && active) {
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
						{page === "trip" && active && (
							<Journey
								journal={() => openJournal(uid)}
								key={active.uid}
								a={active}
								save={library.save}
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
			<SiteFooter recruit={() => go("recruit")} clear={library.clear} />
		</>
	);
}
