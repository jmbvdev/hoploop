import { readdirSync, readFileSync, writeFileSync, lstatSync } from "node:fs";
import { join } from "node:path";
const out = "netlify-demo";
// Pin only the two inline blocks in Netlify’s public badge frame.
// Review new CSP reports if the provider changes the badge.
const badgeScript = "sha256-BkKP2XO6WOEc3kXOiLr2ZoY83hamalKjPY9xBcbXVuw=";
const badgeStyle = "sha256-dpm71Qxeo5pxWyaMYzviupIQAwn7X5aTi/UJLIu/t5o=";
writeFileSync(
	join(out, "_headers"),
	`/*
  Content-Security-Policy: default-src 'self'; script-src 'self' '${badgeScript}'; style-src 'self' '${badgeStyle}'; connect-src 'self'; frame-ancestors 'none'; form-action 'none'; object-src 'none'; base-uri 'none'
  Referrer-Policy: no-referrer
  X-Content-Type-Options: nosniff
  Permissions-Policy: camera=(), payment=(), geolocation=(self), microphone=(self)
/sw.js
  Cache-Control: no-cache
/assets/*
  Cache-Control: public, max-age=31536000, immutable
`,
);
const allowed = new Set([
	"index.html",
	"_headers",
	"portrait.webp",
	"world.webp",
	"cities.webp",
	"quests.webp",
	"gear.webp",
	"regions.webp",
	"destinations.json",
	"hero0.webp",
	"hero1.webp",
	"hero2.webp",
	"hero3.webp",
	"fredoka.woff2",
	"nunito.woff2",
	"fredoka.txt",
	"nunito.txt",
	"mark.svg",
	"sw.js",
	"assets",
]);
for (const file of readdirSync(out, { recursive: true, encoding: "utf8" })) {
	const relative = file.replaceAll("\\", "/");
	const path = join(out, file);
	if (
		lstatSync(path).isSymbolicLink() ||
		(!allowed.delete(relative) &&
			!/^assets\/index-[\w-]+\.(js|css)$/.test(relative))
	)
		throw Error("Unexpected file in static build");
	if (relative === "assets") continue;
	if (
		/127\.0\.0\.1|localhost:|ADMIN_SECRET|LOCAL_AI|node:sqlite|Local admin secret|Simulate checkout|\/api\/session|\/api\/generate|\/api\/extract|\/api\/login|sourceMappingURL/.test(
			readFileSync(path, "utf8"),
		)
	)
		throw Error(`Local-only reference in ${relative}`);
}
if (allowed.size) throw Error("Incomplete demo");
console.log("Public files verified");
