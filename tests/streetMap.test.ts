import test from "node:test";
import assert from "node:assert/strict";
import {
	streetMap,
	markerPositions,
	routePath,
} from "../src/features/itinerary/utils/streetMap.ts";

test("Street tiles use north-up coordinates and keep crowded stops selectable", () => {
	const { anchors, tiles } = streetMap(
		[
			["A", 40, -3],
			["B", 40, -3],
			["C", 40.001, -2.998],
		],
		260,
		276,
	);
	assert.ok(anchors[2].x > anchors[0].x && anchors[2].y < anchors[0].y);
	assert.ok(tiles.length > 0 && tiles.length <= 6);
	const pins = markerPositions(anchors, 260, 276);
	for (const [i, p] of pins.entries()) {
		assert.ok(p.x >= 22 && p.x <= 238 && p.y >= 22 && p.y <= 254);
		for (const q of pins.slice(i + 1))
			assert.ok(Math.hypot(p.x - q.x, p.y - q.y) >= 44);
	}
});
test("Street tiles wrap across the date line", () => {
	const { anchors, tiles } = streetMap(
		[
			["A", 1, 179.99],
			["B", 1, -179.99],
		],
		300,
		276,
	);
	assert.ok(anchors[0].x < anchors[1].x);
	for (const tile of tiles)
		assert.match(
			tile.url,
			/^https:\/\/tile\.openstreetmap\.org\/\d+\/\d+\/\d+\.png$/,
		);
});

test("the illustrated route joins each marker in order", () => {
	assert.equal(routePath([{ x: 1, y: 2 }]), "M 1 2");
	assert.equal(
		routePath([
			{ x: 2, y: 4 },
			{ x: 8, y: 9 },
			{ x: 4, y: 3 },
		]),
		"M 2 4 C 5 4 5 9 8 9 C 6 9 6 3 4 3",
	);
});
