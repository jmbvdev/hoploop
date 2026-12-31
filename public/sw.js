// Cache only the public, versioned application shell. Never cache API responses.
const publicBadge = "/.netlify/scripts/hud?variant=public";
const version = "hoploop-shell-v1";
self.addEventListener("install", (event) =>
	event.waitUntil(
		(async () => {
			const response = await fetch("/", { cache: "reload" });
			if (!response.ok) throw Error("Shell unavailable");
			const html = await response.clone().text();
			const assets = [
				...html.matchAll(/(?:src|href)="(\/assets\/[\w.-]+)"/g),
			].map((m) => m[1]);
			const cache = await caches.open(version);
			await cache.addAll([
				...assets,
				"/mark.svg",
				"/portrait.webp",
				"/world.webp",
				"/cities.webp",
				"/quests.webp",
				"/gear.webp",
				"/regions.webp",
				"/destinations.json",
				"/hero0.webp",
				"/hero1.webp",
				"/hero2.webp",
				"/hero3.webp",
				"/fredoka.woff2",
				"/nunito.woff2",
			]);
			// The hosted shell references this optional public script, even offline.
			// Never save an owner toolbar or block installation if the badge is down.
			if (html.includes(publicBadge)) {
				await cache.add(publicBadge).catch(() => undefined);
			}
			await cache.put("/", response);
		})(),
	),
);
self.addEventListener("activate", (event) =>
	event.waitUntil(
		(async () => {
			for (const key of await caches.keys())
				if (key.startsWith("hoploop-shell-") && key !== version)
					await caches.delete(key);
			await self.clients.claim();
		})(),
	),
);
self.addEventListener("fetch", (event) => {
	const url = new URL(event.request.url);
	if (
		event.request.method !== "GET" ||
		url.origin !== location.origin ||
		url.pathname.startsWith("/api/")
	)
		return;
	event.respondWith(
		fetch(event.request).catch(async () => {
			// Font and module requests carry an Origin header absent from precache requests.
			// Restrict URL-only lookup to the public badge, fonts and bundles.
			const key =
				url.pathname + url.search === publicBadge ||
				["/fredoka.woff2", "/nunito.woff2"].includes(url.pathname) ||
				/^\/assets\/index-[\w-]+\.(js|css)$/.test(url.pathname)
					? url.href
					: event.request;
			const cache = await caches.open(version);
			return (await cache.match(key)) || Response.error();
		}),
	);
});
