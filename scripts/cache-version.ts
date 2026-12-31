import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
const folder = process.argv[2] === "demo" ? "netlify-demo" : "dist";
const path = `${folder}/sw.js`,
	hash = createHash("sha256");
const bundles = readdirSync(folder + "/assets")
	.filter((file) => /^[\w-]+\.(js|css)$/.test(file))
	.sort()
	.map((file) => "/assets/" + file);
for (const file of [
	...bundles.map((file) => folder + file),
	`${folder}/index.html`,
	`${folder}/mark.svg`,
	`${folder}/portrait.webp`,
	`${folder}/world.webp`,
	`${folder}/cities.webp`,
	`${folder}/quests.webp`,
	`${folder}/gear.webp`,
	`${folder}/regions.webp`,
	`${folder}/destinations.json`,
	`${folder}/hero0.webp`,
	`${folder}/hero1.webp`,
	`${folder}/hero2.webp`,
	`${folder}/hero3.webp`,
	`${folder}/fredoka.woff2`,
	`${folder}/nunito.woff2`,
	path,
])
	hash.update(readFileSync(file));
writeFileSync(
	path,
	readFileSync(path, "utf8")
		.replace(
			"const bundles = [];",
			"const bundles = " + JSON.stringify(bundles) + ";",
		)
		.replace(
			"hoploop-shell-v1",
			`hoploop-shell-${hash.digest("hex").slice(0, 16)}`,
		),
);
