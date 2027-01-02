import { useEffect, useState } from "react";
import { type Session, post, publicDemo } from "../../shared/api.ts";
import { read } from "../../shared/storage.ts";

export function useSession() {
	const [session, setSession] = useState<Session | null>(null);
	const [ready, setReady] = useState(false);
	const [online, setOnline] = useState(navigator.onLine);

	useEffect(() => {
		const up = () => setOnline(true),
			down = () => setOnline(false);
		window.addEventListener("online", up);
		window.addEventListener("offline", down);
		if (online && !publicDemo)
			post<Session>("session")
				.then(setSession)
				.catch(down)
				.finally(() => setReady(true));
		else setReady(true);
		return () => {
			window.removeEventListener("online", up);
			window.removeEventListener("offline", down);
		};
	}, [online]);
	const space = publicDemo
		? "public-demo"
		: (session?.space ?? read("hop.space", "guest"));
	return { session, setSession, ready, online, space };
}
