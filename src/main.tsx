import { translate } from "./shared/i18n/language.ts";
import { createRoot } from "react-dom/client";
import { App } from "./app/components/App/App.tsx";
import "./app/site.css";
const root = document.getElementById("root");
if (root) createRoot(root).render(<App />);
if ("serviceWorker" in navigator && import.meta.env.PROD)
	navigator.serviceWorker
		.register("/sw.js")
		.catch(() =>
			document.body.append(
				translate(
					document.documentElement.lang === "es" ? "es" : "en",
					"Offline cache unavailable.",
				),
			),
		);
