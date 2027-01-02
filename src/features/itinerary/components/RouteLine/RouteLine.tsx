import { routePath, type Position } from "../../utils/streetMap.ts";
import type { Chapter } from "../../../../domain/city/itinerary.ts";

type RouteLineProps = {
	streets: boolean;
	anchors: Position[];
	pins: Position[];
	chapters: Chapter[];
};
export function RouteLine({
	streets,
	anchors,
	pins,
	chapters,
}: RouteLineProps) {
	if (!streets) {
		const path = routePath(pins);
		return (
			<g fill="none" strokeLinecap="round">
				<path d={path} stroke="#583924" strokeWidth="18" />
				<path d={path} stroke="#f9da8d" strokeWidth="14" />
				<path d={path} stroke="#a05c34" strokeWidth="3" strokeDasharray="4 8" />
			</g>
		);
	}
	const line = anchors.map((p) => p.x + "," + p.y).join(" ");
	return (
		<g>
			<polyline points={line} fill="none" stroke="white" strokeWidth="6" />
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
	);
}
