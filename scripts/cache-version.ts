import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
const path = "dist/sw.js",
	hash = createHash("sha256");
for (const file of [
	"dist/index.html",
	"dist/mark.svg",
	"dist/budapest.svg",
	path,
])
	hash.update(readFileSync(file));
writeFileSync(
	path,
	readFileSync(path, "utf8").replace(
		"hoploop-shell-v1",
		`hoploop-shell-${hash.digest("hex").slice(0, 16)}`,
	),
);
