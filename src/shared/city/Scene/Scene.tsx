import { type Role } from "../../../domain/city/trip.ts";
import { Avatar } from "../Avatar/Avatar.tsx";
import "./Scene.css";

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
