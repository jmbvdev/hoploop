import { useEffect, useState } from "react";
import { type Session, post, publicDemo } from "../shared/api.ts";
import { LanguageContext, type Language } from "../shared/i18n/language.ts";
import { read, write } from "../shared/storage.ts";
import { Workspace } from "./Workspace.tsx";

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
	if (!ready) return <p>Hoploop…</p>;
	return (
		<LanguageContext.Provider value={language}>
			<Workspace
				change={change}
				key={space}
				session={session}
				update={setSession}
				online={online}
				space={space}
			/>
		</LanguageContext.Provider>
	);
}
