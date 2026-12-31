const paths = {
	settings:
		"M3 7h3m6 0h9M3 17h9m6 0h3M12 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0M18 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
	chevron: "M5 9l7 7 7-7",
	close: "M5 5l14 14M19 5 5 19",
	mail: "M3 5h18v14H3zM3 6l9 7 9-7",
	plus: "M5 12h14M12 5v14",
	back: "M20 12H4m7-7-7 7 7 7",
	external: "M13 5h6v6M19 5 6 18",
	down: "M12 4v16m-6-6 6 6 6-6",
	book: "M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14",
	globe:
		"M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M2 12h20M12 2c-6 6-6 14 0 20 6-6 6-14 0-20",
	user: "M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21a8 7 0 0 1 16 0",
	arrow: "M4 12h16m-7-7 7 7-7 7",
	check: "M4 12l5 5L20 6",
	pin: "M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0m-5 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
	compass: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M17 7l-3 7-7 3 3-7z",
	play: "M6 4v16l13-8z",
};
export function Icon({ name }: { name: keyof typeof paths }) {
	return (
		<svg
			viewBox="0 0 24 24"
			width="21"
			height="21"
			fill="none"
			stroke="currentColor"
			strokeWidth="2.2"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			<path d={paths[name]} />
		</svg>
	);
}
