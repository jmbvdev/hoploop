import {
	Journal,
	Setup,
	Journey,
	Destination,
	CityJourney,
} from "../../screens.ts";
import type { SetupProps } from "../../../features/park-walk/types.ts";
import { TripLibrary } from "../../../features/library/components/TripLibrary/TripLibrary.tsx";
import { SiteFooter } from "../../layout/SiteFooter/SiteFooter.tsx";
import { useEffect, useState, Suspense } from "react";
import {
	create,
	current,
	revise,
} from "../../../domain/park-walk/adventure.ts";
import { Account } from "../../../features/account/components/Account/Account.tsx";
import { useLibrary } from "../../../features/library/hooks/useLibrary.ts";
import { type Session, publicDemo } from "../../../shared/api.ts";
import { write } from "../../../shared/storage.ts";
import type { Language } from "../../../shared/i18n/language.ts";
import { SiteHeader } from "../../layout/SiteHeader/SiteHeader.tsx";
import { SyncNotice } from "../../../features/library/components/SyncNotice/SyncNotice.tsx";
import { Chooser } from "../../../features/home/components/Chooser/Chooser.tsx";
import { WorldJourney } from "../../../features/itinerary/components/WorldJourney/WorldJourney.tsx";
import type { Role } from "../../../domain/city/trip.ts";
import { LoadingTrail } from "../../../shared/ui/LoadingTrail/LoadingTrail.tsx";
import { useNavigation } from "../../hooks/useNavigation.ts";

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
	const [role, choose] = useState<Role>("Explorer");
	const library = useLibrary(space, !!session?.name, online);
	const {
		page,
		invite,
		setInvite,
		preview,
		propose,
		go,
		view,
		openJournal,
		uid,
	} = useNavigation();
	useEffect(() => {
		write("hop.space", space);
	}, [space]);
	const selected = library.entries.find((e) => e.trip.uid === uid)?.trip;
	const world = selected && "country" in selected ? selected : null;
	const active = selected && "history" in selected ? selected : null;

	const launch: SetupProps["launch"] = (brief, plan, session) => {
		if (page === "edit" && active) {
			if (
				active.expenses.length &&
				brief.currency !== current(active).brief.currency
			)
				throw Error("Keep the original currency while expenses exist.");
			const next = revise(active, brief, {}, "Updated preferences");
			view(uid);
			propose(next);
			return;
		}
		const adventure = create(brief, plan);
		library.save(adventure);
		if (session) {
			update(session);
			setInvite("");
		}
		view(adventure.uid);
	};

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
					<Suspense fallback={<LoadingTrail />}>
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
								launch={launch}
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
