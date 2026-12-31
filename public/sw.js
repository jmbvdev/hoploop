// Cache only the public, versioned application shell. Never cache API responses.
const bundles = [];
const version = "hoploop-shell-v1";
self.addEventListener("install", (event) =>
	event.waitUntil(
		(async () => {
			const response = await fetch("/", { cache: "reload" });
			if (!response.ok) throw Error("Shell unavailable");
			const html = await response.clone().text();
			const assets = bundles.length
				? bundles
				: [...html.matchAll(/(?:src|href)="(\/assets\/[\w.-]+)"/g)].map(
						(m) => m[1],
					);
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
	// Immutable, fingerprinted modules are safe to reuse without a network round trip.
	if (bundles.includes(url.pathname) && !url.search) {
		event.respondWith(
			caches
				.open(version)
				.then(
					async (cache) =>
						(await cache.match(url.href)) ?? fetch(event.request),
				),
		);
		return;
	}
	event.respondWith(
		fetch(event.request).catch(async () => {
			// Font and module requests carry an Origin header absent from precache requests.
			// Restrict URL-only lookup to the public fonts.
			const key = ["/fredoka.woff2", "/nunito.woff2"].includes(url.pathname)
				? url.href
				: event.request;
			const cache = await caches.open(version);
			return (await cache.match(key)) || Response.error();
		}),
	);
});
