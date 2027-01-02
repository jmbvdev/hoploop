import type { Activity, Role } from "../../domain/city/trip.ts";
import { chapterArt } from "../../domain/city/itinerary.ts";
import { Avatar } from "./Avatar.tsx";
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
