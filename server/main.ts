import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { extname } from "node:path";
import { Store, Problem } from "./store.ts";
import { api } from "./api.ts";
const port = Number(process.env.PORT ?? 4173);
const origin = `http://127.0.0.1:${port}`;
mkdirSync(".local", { recursive: true });
const handle = api(
	new Store(process.env.HOP_TEST === "1" ? ":memory:" : ".local/hop.sqlite"),
	{ ai: process.env.LOCAL_AI === "1", admin: process.env.ADMIN_SECRET },
);
const types: Record<string, string> = {
	".html": "text/html; charset=utf-8",
	".js": "text/javascript",
	".css": "text/css",
	".webp": "image/webp",
	".svg": "image/svg+xml",
	".woff2": "font/woff2",
	".json": "application/json",
};
createServer(async (req, res) => {
	res.setHeader(
		"Content-Security-Policy",
		"default-src 'self'; img-src 'self' https://tile.openstreetmap.org; script-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'; object-src 'none'; connect-src 'self'",
	);
	res.setHeader("Referrer-Policy", "no-referrer");
	res.setHeader("X-Content-Type-Options", "nosniff");
	res.setHeader("Cache-Control", "no-store");
	const path = req.url ?? "/";
	try {
		if (req.headers.host !== origin.slice(7))
			throw new Problem(403, "Invalid host.");
		if (path.startsWith("/api/")) {
			if (
				req.method !== "POST" ||
				req.headers.origin !== origin ||
				req.headers["content-type"] !== "application/json"
			)
				throw new Problem(403, "Invalid request.");
			const chunks: Buffer[] = [];
			let size = 0;
			for await (const chunk of req) {
				size += chunk.length;
				if (size > 131072) throw new Problem(413, "Request too large.");
				chunks.push(chunk);
			}
			const data = await handle(
				path.slice(5),
				JSON.parse(Buffer.concat(chunks).toString()),
				req.headers.cookie?.match(/(?:^|; )hop=([\w-]+)/)?.[1] ?? "",
				(cookie) => res.setHeader("Set-Cookie", cookie),
			);
			res.setHeader("Content-Type", "application/json");
			res.end(JSON.stringify(data));
			return;
		}
		const file = path === "/" ? "/index.html" : path;
		const type = types[extname(file)];
		if (
			req.method !== "GET" ||
			!/^\/(assets\/)?[a-zA-Z0-9_-]+\.[a-z0-9]+$/.test(file) ||
			!type ||
			!existsSync(`dist${file}`)
		)
			throw new Problem(404, "Not found.");
		res.setHeader("Content-Type", type);
		res.end(readFileSync(`dist${file}`));
	} catch (e) {
		res.statusCode = e instanceof Problem ? e.status : 400;
		res.setHeader("Content-Type", "application/json");
		res.end(
			JSON.stringify({
				error:
					e instanceof Problem
						? e.message
						: "Cannot process this request. Check the fields and try again.",
			}),
		);
	}
}).listen(port, "127.0.0.1", () => console.log(`Hoploop · ${origin}`));
