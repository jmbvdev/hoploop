import type { Activity, Role } from "./trip.ts";
import { chapterArt } from "./itinerary.ts";
import { Avatar } from "./Chooser.tsx";
import "./scenes.css";

export function Scene({
	scene,
	role,
	title,
}: {
	scene?: string;
	role: Role;
	title: string;
}) {
	return (
		<div className="skyline">
			<div aria-hidden="true" className="panorama" data-scene={scene} />
			<Avatar role={role} />
			<strong>{title}</strong>
		</div>
	);
}
export function Art({ art }: { art: string }) {
	return <span aria-hidden="true" className="chapterArt" data-art={art} />;
}
export function ChapterArt({ activity }: { activity: Activity }) {
	return <Art art={chapterArt(activity)} />;
}
