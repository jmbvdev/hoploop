const radians = Math.PI / 180;
export function distance(
	a: { lat: number; lon: number },
	b: { lat: number; lon: number },
) {
	return Math.round(
		111195 *
			Math.hypot(
				a.lat - b.lat,
				(a.lon - b.lon) * Math.cos(((a.lat + b.lat) * radians) / 2),
			),
	);
}
