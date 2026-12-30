import { createRoot } from "react-dom/client";
import { App } from "./app/App.tsx";
import "./ui/site.css";
const root = document.getElementById("root");
if (root) createRoot(root).render(<App />);
if ("serviceWorker" in navigator && import.meta.env.PROD)
	navigator.serviceWorker
		.register("/sw.js")
		.catch(() => document.body.append("Offline cache unavailable."));
