import type { Location } from "../../../domain/city/cities.ts";

export type Position = { x: number; y: number };
const tileSize = 256;
const tileServer = "https://tile.openstreetmap.org";

// Web Mercator world fractions, unwrapped around the first stop at the date line.
export function streetMap(points: Location[], width: number, height: number) {
	const origin = points[0][2];
	const positions = points.map(([, lat, lon]) => {
		const angle = (Math.max(-85.0511, Math.min(85.0511, lat)) * Math.PI) / 180;
		return {
			x: (lon + 180) / 360 + Math.round((origin - lon) / 360),
			y: (1 - Math.asinh(Math.tan(angle)) / Math.PI) / 2,
		};
	});
	const xs = positions.map((p) => p.x),
		ys = positions.map((p) => p.y);
	const left = Math.min(...xs),
		top = Math.min(...ys);
	const dx = Math.max(...xs) - left,
		dy = Math.max(...ys) - top;
	const zoom = Math.max(
		0,
		Math.min(
			17,
			Math.floor(
				Math.log2(
					Math.min(
						Math.max(1, width - 68) / Math.max(dx, 1e-8),
						(height - 68) / Math.max(dy, 1e-8),
					) / tileSize,
				),
			),
		),
	);
	const side = 2 ** zoom;
	const scale = side * tileSize;
	const x0 = Math.round((left + dx / 2) * scale - width / 2);
	const y0 = Math.round((top + dy / 2) * scale - height / 2);
	const tiles = [];
	for (let x = Math.floor(x0 / tileSize); x * tileSize < x0 + width; x++) {
		for (
			let y = Math.max(0, Math.floor(y0 / tileSize));
			y * tileSize < y0 + height && y < side;
			y++
		) {
			const column = ((x % side) + side) % side;
			tiles.push({
				left: x * tileSize - x0,
				top: y * tileSize - y0,
				url: tileServer + "/" + zoom + "/" + column + "/" + y + ".png",
			});
		}
	}
	return {
		tiles,
		anchors: positions.map((p) => ({
			x: p.x * scale - x0,
			y: p.y * scale - y0,
		})),
	};
}

export function markerPositions(
	anchors: Position[],
	width: number,
	height: number,
) {
	const pins: Position[] = [];
	for (const point of anchors) {
		let best = point,
			gap = 0;
		for (let j = 0; j <= 32; j++) {
			const angle = (j * Math.PI) / 4,
				r = Math.ceil(j / 8) * 50;
			const x = point.x + r * Math.cos(angle),
				y = point.y + r * Math.sin(angle);
			if (x < 24 || x > width - 24 || y < 24 || y > height - 24) continue;
			const min = Math.min(...pins.map((p) => Math.hypot(x - p.x, y - p.y)));
			if (min > gap) {
				best = { x, y };
				gap = min;
			}
			if (min >= 48) break;
		}
		pins.push(best);
	}
	return pins;
}

export function routePath(pins: readonly Position[]) {
	return pins
		.map(({ x, y }, i) => {
			if (!i) return "M " + x + " " + y;
			const prev = pins[i - 1];
			const mid = (x + prev.x) / 2;
			return ["C", mid, prev.y, mid, y, x, y].join(" ");
		})
		.join(" ");
}
