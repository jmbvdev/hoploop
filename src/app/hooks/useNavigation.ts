import { useState } from "react";
import type { Adventure } from "../../domain/park-walk/adventure.ts";
import { publicDemo } from "../../shared/api.ts";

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

export function useNavigation() {
	const [page, setPage] = useState<Page>(invitation ? "setup" : "home");
	const [uid, setTripId] = useState("");
	const [invite, setInvite] = useState(invitation);
	const [preview, propose] = useState<Adventure | null>(null);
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
	return {
		page,
		invite,
		setInvite,
		preview,
		propose,
		go,
		view,
		openJournal,
		uid,
	};
}
