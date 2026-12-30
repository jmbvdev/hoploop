const colors = [
	"#ffbc74",
	"#a4d3ee",
	"#ffda72",
	"#ffae9f",
	"#abdfa1",
	"#d4b8ff",
	"#aab4ee",
	"#d5ed87",
];
export function Portrait({ index }: { index: number }) {
	return (
		<svg viewBox="0 0 100 92" aria-hidden="true" className="portrait">
			<rect width="100" height="92" rx="24" fill={colors[index]} />
			<g stroke="#163f36" strokeWidth="3" strokeLinejoin="round">
				<path d="M13 95Q18 61 50 61T87 95" fill="#2b7763" />
				<path d="M27 73l20 16 24-19" fill="#ef794b" />
				<path
					d="M25 42Q22 18 49 18T76 42V53Q76 73 50 73T24 52Z"
					fill="#fff4cd"
				/>
				<path d="M46 57l5 4 6-4" fill="none" />
				<path d="M40 43v6m20-6v6" strokeWidth="5" strokeLinecap="round" />
				{index === 0 ? (
					<path
						d="M28 32v-8C8 13 34 1 40 13 47 0 65 7 63 13 83 7 88 23 72 26v6Z"
						fill="white"
					/>
				) : index === 1 ? (
					<path d="M12 32h76L73 26 56 8 24 23Z" fill="#ee7e4f" />
				) : index === 2 ? (
					<path d="M12 32h77l-15-4-6-14H33l-6 14Z" fill="#cb894f" />
				) : index === 3 ? (
					<g fill="#203f39">
						<rect x="26" y="55" width="48" height="29" rx="5" />
						<circle cx="50" cy="69" r="10" fill="#91d3c3" />
						<path d="M22 30Q28 1 71 17l-2 13Z" />
					</g>
				) : index === 4 ? (
					<path d="M13 35Q27 0 54 11L87 35H13" fill="#f3b550" />
				) : index === 5 ? (
					<g fill="none">
						<circle cx="39" cy="47" r="10" />
						<circle cx="61" cy="47" r="10" />
						<path d="M22 29Q15 19 54 10t18 19Z" fill="#9750a3" />
					</g>
				) : index === 6 ? (
					<path
						d="M25 47L20 13 41 22H60L82 13 76 48 60 34 50 42 39 34Z"
						fill="#35426d"
					/>
				) : (
					<path
						d="M50 24Q35 26 32 7 49 6 50 24 49 5 69 8 67 25 50 24"
						fill="#70ac47"
					/>
				)}
			</g>
		</svg>
	);
}
