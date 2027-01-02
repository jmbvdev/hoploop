import test from "node:test";
import assert from "node:assert/strict";
import {
	streetMap,
	markerPositions,
} from "../src/features/itinerary/map/streetMap.ts";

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
