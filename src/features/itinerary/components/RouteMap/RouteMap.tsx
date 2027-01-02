import { RouteLine } from "../RouteLine/RouteLine.tsx";
import { useState } from "react";
import { type Chapter } from "../../../../domain/city/itinerary.ts";
import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import { ChapterArt } from "../../../../shared/city/ChapterArt/ChapterArt.tsx";
import { markerPositions, streetMap } from "../../utils/streetMap.ts";
import { useMapWidth } from "../../hooks/useMapWidth.ts";
import "./RouteMap.css";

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
	const [mode, setMode] = useState<"art" | "streets" | "error">("art");
	const height = 276;
	const points = chapters.flatMap((c) => (c.point ? [c.point] : []));
	const hasMap = points.length > 0 && points.length === chapters.length;
	const { graphic, width } = useMapWidth(hasMap);
	if (!hasMap) return null;
	const streets = mode === "streets";
	const { tiles, anchors } = streetMap(points, width, height);
	const pins = markerPositions(anchors, width, height);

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
						<RouteLine
							streets={streets}
							anchors={anchors}
							pins={pins}
							chapters={chapters}
						/>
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
