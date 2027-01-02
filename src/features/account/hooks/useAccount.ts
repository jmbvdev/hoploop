import { useState } from "react";
import { post, message, type Session } from "../../../shared/api.ts";

type Fields = {
	name: string;
	company: string;
	email: string;
	type: string;
	linkedin: string;
	message: string;
};
type AccessRequest = { id: string; data: Fields; status: string };
export function useAccount(update: (s: Session) => void) {
	const [status, say] = useState("");
	const [requests, setRequests] = useState<AccessRequest[]>([]);
	async function run(action: () => Promise<void>) {
		try {
			say("");
			await action();
		} catch (e) {
			say(message(e));
		}
	}
	async function refresh() {
		setRequests(await post<AccessRequest[]>("inbox"));
	}
	return { update, run, say, status, requests, refresh };
}
export type AccountActions = ReturnType<typeof useAccount>;
