import { useRef, useState, useLayoutEffect } from "react";
import type { Chapter } from "../../../domain/city/itinerary.ts";
import { useLanguage } from "../../../shared/i18n/language.ts";
import { ChapterArt } from "../../../shared/city/Scene.tsx";
import { markerPositions, streetMap } from "./streetMap.ts";
import "./routeMap.css";

export function RouteMap({
	chapters,
	index,
	pick,
	scene,
	visited,
}: {
	chapters: Chapter[];
	index: number;
	pick: (i: number) => void;
	scene?: string;
	visited: boolean[];
}) {
	const { t } = useLanguage();
	const graphic = useRef<SVGSVGElement>(null);
	const [width, resize] = useState(320);
	const [mode, setMode] = useState<"art" | "streets" | "error">("art");
	const height = 276;
	const points = chapters.flatMap((c) => (c.point ? [c.point] : []));
	const hasMap = points.length > 0 && points.length === chapters.length;
	useLayoutEffect(() => {
		const node = graphic.current;
		if (!hasMap || !node) return;
		function measure() {
			if (node?.clientWidth) resize(node.clientWidth);
		}
		measure();
		const observer = new ResizeObserver(measure);
		observer.observe(node);
		return () => observer.disconnect();
	}, [hasMap]);
	if (!hasMap) return null;
	const streets = mode === "streets";
	const { tiles, anchors } = streetMap(points, width, height);
	const pins = markerPositions(anchors, width, height);
	const line = anchors.map((p) => p.x + "," + p.y).join(" ");
	const path = pins
		.map(({ x, y }, i) => {
			if (!i) return "M " + x + " " + y;
			const prev = pins[i - 1];
			const mid = (x + prev.x) / 2;
			return ["C", mid, prev.y, mid, y, x, y].join(" ");
		})
		.join(" ");
	return (
		<>
			<div className="mapModes">
				<button
					type="button"
					aria-pressed={!streets}
					onClick={() => setMode("art")}
				>
					{t("Adventure")}
				</button>
				<button
					type="button"
					aria-pressed={streets}
					onClick={() => setMode(navigator.onLine ? "streets" : "error")}
				>
					{t("Streets")}
				</button>
			</div>
			<div className="routeMap">
				<div className="mapCanvas">
					{streets ? (
						tiles.map((tile) => (
							<img
								key={tile.url + "-" + tile.left}
								alt=""
								draggable={false}
								width="256"
								height="256"
								style={{ left: tile.left, top: tile.top }}
								src={tile.url}
								referrerPolicy="origin"
								onError={() => setMode("error")}
							/>
						))
					) : (
						<div className="panorama" data-scene={scene} aria-hidden="true" />
					)}
					<svg
						ref={graphic}
						height={height}
						aria-label={t("Stop order, north up")}
					>
						{streets ? (
							<g>
								<polyline
									points={line}
									fill="none"
									stroke="white"
									strokeWidth="6"
								/>
								<polyline
									points={line}
									fill="none"
									stroke="#086552"
									strokeWidth="4"
									strokeDasharray="6 5"
								/>
								{anchors.map((p, i) => (
									<g key={chapters[i].activity}>
										<line
											x1={p.x}
											y1={p.y}
											x2={pins[i].x}
											y2={pins[i].y}
											stroke="#172944"
											strokeWidth="2"
										/>
										<circle
											cx={p.x}
											cy={p.y}
											r="5"
											stroke="white"
											strokeWidth="2"
											fill="#172944"
										/>
									</g>
								))}
							</g>
						) : (
							<g fill="none" strokeLinecap="round">
								<path d={path} stroke="#583924" strokeWidth="18" />
								<path d={path} stroke="#f9da8d" strokeWidth="14" />
								<path
									d={path}
									stroke="#a05c34"
									strokeWidth="3"
									strokeDasharray="4 8"
								/>
							</g>
						)}
						{pins.map((p, i) => (
							<foreignObject
								x={p.x - 22}
								y={p.y - 22}
								width="44"
								height="44"
								key={chapters[i].activity}
							>
								<button
									type="button"
									aria-pressed={index === chapters[i].index}
									aria-label={chapters[i].place}
									onClick={() => pick(chapters[i].index)}
								>
									{!streets && <ChapterArt activity={chapters[i].activity} />}
									{visited[i] && (
										<b className="pinCheck" aria-hidden="true">
											✓
										</b>
									)}
									<span>{i + 1}</span>
								</button>
							</foreignObject>
						))}
					</svg>
				</div>
				{streets && (
					<a
						className="mapCredit"
						href="https://www.openstreetmap.org/copyright"
						target="_blank"
						rel="noreferrer"
					>
						© OpenStreetMap contributors
					</a>
				)}
				<small role="status">
					{t(
						mode === "error"
							? "Street map unavailable. You can still follow the illustrated route."
							: streets
								? "Stops in order. Open the walking route for directions."
								: "Illustrated route · Approximate positions",
					)}
				</small>
			</div>
		</>
	);
}
