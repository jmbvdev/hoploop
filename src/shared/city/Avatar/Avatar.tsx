import { roles, type Role } from "../../../domain/city/trip.ts";

export function Avatar({ role }: { role: Role }) {
	return (
		<img className="traveler" alt="" src={`/hero${roles.indexOf(role)}.webp`} />
	);
}
