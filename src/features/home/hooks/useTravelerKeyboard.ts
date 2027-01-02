import { roles, type Role } from "../../../domain/city/trip.ts";
import { useRef, useLayoutEffect } from "react";

export function useTravelerKeyboard(
	role: Role,
	choose: (role: Role) => void,
	confirmTraveler: () => void,
) {
	const party = useRef<HTMLDivElement>(null);

	useLayoutEffect(() => {
		function navigate(event: KeyboardEvent) {
			const group = party.current;
			if (
				!group ||
				event.defaultPrevented ||
				event.altKey ||
				event.ctrlKey ||
				event.metaKey ||
				event.shiftKey ||
				event.isComposing
			)
				return;
			if (
				!event.key.startsWith("Arrow") &&
				event.key !== "Enter" &&
				event.key !== "Home" &&
				event.key !== "End"
			)
				return;
			const target = event.target;
			if (
				target !== document.body &&
				target !== group.closest("main") &&
				!(target instanceof Node && group.contains(target))
			)
				return;
			if (document.querySelector("dialog[open]")) return;
			const buttons = Array.from(group.querySelectorAll("button"));
			const focused =
				target instanceof HTMLButtonElement ? buttons.indexOf(target) : -1;
			const current = focused < 0 ? roles.indexOf(role) : focused;
			let next = current;
			switch (event.key) {
				case "Enter":
					event.preventDefault();
					if (event.repeat) return;
					if (focused >= 0) choose(roles[focused]);
					confirmTraveler();
					return;
				case "ArrowRight":
					next++;
					break;
				case "ArrowLeft":
					next--;
					break;
				case "ArrowUp":
				case "ArrowDown": {
					const columns =
						getComputedStyle(group).gridTemplateColumns.split(" ").length;
					const stride = columns >= roles.length ? 1 : columns;
					next += event.key === "ArrowUp" ? -stride : stride;
					break;
				}
				case "Home":
				case "End":
					if (focused < 0) return;
					next = event.key === "Home" ? 0 : roles.length - 1;
					break;
				default:
					return;
			}
			event.preventDefault();
			const index = (next + roles.length) % roles.length;
			choose(roles[index]);
			buttons[index]?.focus();
		}
		document.addEventListener("keydown", navigate);
		return () => document.removeEventListener("keydown", navigate);
	}, [role, choose, confirmTraveler]);
	return party;
}
