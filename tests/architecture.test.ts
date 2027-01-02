import assert from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import { posix } from "node:path";
import { test } from "node:test";
import { parseSync } from "vite";

function imports(file: string) {
	const code = readFileSync(file, "utf8");
	const { module } = parseSync(file, code);
	const requests = [
		...module.staticImports.map(({ moduleRequest }) => moduleRequest.value),
		...module.staticExports.flatMap(({ entries }) =>
			entries.map(({ moduleRequest }) => moduleRequest?.value),
		),
		...module.dynamicImports.map(({ moduleRequest }) =>
			code.slice(moduleRequest.start + 1, moduleRequest.end - 1),
		),
	];
	return requests
		.filter((path): path is string => !!path?.startsWith("."))
		.map((path) => posix.join(posix.dirname(file), path));
}

const graph = new Map(
	globSync("src/**/*.{ts,tsx}").map((file) => {
		const path = file.replaceAll("\\", "/");
		return [path, imports(path)];
	}),
);

test("only app composes features and browser modules stay inside src", () => {
	for (const [file, dependencies] of graph) {
		const [, layer, feature] = file.split("/");
		for (const target of dependencies) {
			const [root, targetLayer, targetFeature] = target.split("/");
			const edge = file + " → " + target;
			assert.equal(root, "src", edge);
			if (layer === "domain") assert.equal(targetLayer, "domain", edge);
			if (layer === "shared" || layer === "features")
				assert.ok(["shared", "domain", layer].includes(targetLayer), edge);
			if (targetLayer === "features" && layer !== "app")
				assert.equal(targetFeature, feature, edge);
		}
	}
});

test("source imports, including lazy screens, form an acyclic graph", () => {
	const visited = new Set<string>();
	const stack = new Set<string>();

	function visit(file: string) {
		if (visited.has(file)) return;
		assert.ok(!stack.has(file), [...stack, file].join(" → "));
		stack.add(file);
		for (const dependency of graph.get(file) ?? []) visit(dependency);
		stack.delete(file);
		visited.add(file);
	}

	for (const file of graph.keys()) visit(file);
});

test("every stylesheet is reachable from a browser entry or screen", () => {
	const reachable = new Set<string>();
	function include(path: string) {
		if (reachable.has(path)) return;
		reachable.add(path);
		for (const dependency of graph.get(path) ?? []) include(dependency);
		if (!path.endsWith(".css")) return;
		const css = readFileSync(path, "utf8");
		for (const match of css.matchAll(/@import\s+["']([^"']+)["']/g))
			include(posix.join(posix.dirname(path), match[1]));
	}
	include("src/main.tsx");
	for (const file of globSync("src/**/*.css"))
		assert.ok(reachable.has(file.replaceAll("\\", "/")), file);
});

test("components and hooks have consistent locations", () => {
	for (const file of graph.keys()) {
		const name = posix.basename(file);
		const folder = posix.basename(posix.dirname(file));
		if (name.endsWith(".tsx") && file !== "src/main.tsx") {
			assert.equal(name, folder + ".tsx", file);
		}
		if (/^use[A-Z].*\.ts$/.test(name)) assert.equal(folder, "hooks", file);
	}
});
