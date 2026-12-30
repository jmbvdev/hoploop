import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
const folder = process.argv[2] === "demo" ? "netlify-demo" : "dist";
const path = `${folder}/sw.js`,
	hash = createHash("sha256");
for (const file of [
	`${folder}/index.html`,
	`${folder}/mark.svg`,
	`${folder}/budapest.svg`,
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
