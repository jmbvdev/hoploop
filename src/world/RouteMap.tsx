import type { Chapter } from "./itinerary.ts";
import { useLanguage } from "../i18n/language.ts";

export function RouteMap({
	chapters,
	index,
	pick,
}: {
	chapters: Chapter[];
	index: number;
	pick: (i: number) => void;
}) {
	const { t } = useLanguage();
	const points = chapters.flatMap((c) => (c.point ? [c.point] : []));
	if (points.length < 1 || points.length !== chapters.length) return null;
	const x = points.map((p) => p[2] * Math.cos((points[0][1] * Math.PI) / 180)),
		y = points.map((p) => -p[1]);
	const center = (values: number[]) =>
		(Math.min(...values) + Math.max(...values)) / 2;
	const scale = Math.min(
		334 / Math.max(0.0001, Math.max(...x) - Math.min(...x)),
		132 / Math.max(0.0001, Math.max(...y) - Math.min(...y)),
	);
	const pins: { x: number; y: number }[] = [];
	for (let i = 0; i < points.length; i++) {
		const a = 200 + (x[i] - center(x)) * scale,
			b = 100 + (y[i] - center(y)) * scale;
		let best = { x: a, y: b },
			gap = 0;
		for (let j = 0; j <= 32; j++) {
			const angle = (j * Math.PI) / 4,
				r = Math.ceil(j / 8) * 40;
			const px = a + r * Math.cos(angle),
				py = b + r * Math.sin(angle);
			if (px < 24 || px > 376 || py < 24 || py > 176) continue;
			const min = Math.min(...pins.map((p) => Math.hypot(px - p.x, py - p.y)));
			if (min > gap) {
				best = { x: px, y: py };
				gap = min;
			}
			if (min >= 42) break;
		}
		pins.push(best);
	}
	return (
		<div className="routeMap">
			<svg viewBox="0 0 400 200" aria-label={t("Stop order, north up")}>
				<polyline
					points={pins.map((p) => `${p.x},${p.y}`).join(" ")}
					fill="none"
					stroke="#146b58"
					strokeWidth="4"
					strokeDasharray="6 6"
					strokeLinecap="round"
				/>
				{pins.map((p, i) => (
					<foreignObject
						x={p.x - 21}
						y={p.y - 21}
						width="42"
						height="42"
						key={chapters[i].activity}
					>
						<button
							type="button"
							aria-pressed={index === chapters[i].index}
							aria-label={chapters[i].place}
							onClick={() => pick(chapters[i].index)}
						>
							{i + 1}
						</button>
					</foreignObject>
				))}
			</svg>
			<small>
				{t("Stop order, north up")} · {t("Approximate positions")}
			</small>
		</div>
	);
}
