export function Chest({ open = false }: { open?: boolean }) {
	return (
		<svg
			className="chestIcon"
			viewBox="0 0 32 30"
			shapeRendering="crispEdges"
			aria-hidden="true"
		>
			<ellipse cx="16" cy="27" rx="13" ry="2" fill="#573627" opacity=".18" />
			<path fill="#382436" d="M3 11h2V8h22v3h2v15H3z" />
			<path fill="#9c4126" d="M5 15h22v9H5z" />
			<path fill="#dc7232" d="M6 17h20v2H6zM6 21h20v1H6z" />
			<path fill="#ffc738" d="M6 15h3v9H6zM23 15h3v9h-3z" />
			{open ? (
				<g className="lid">
					<path fill="#382436" d="M4 13V4h2V2h20v2h2v9z" />
					<path fill="#ffd863" d="M6 5h20v7H6z" />
					<path fill="#fff5a8" d="M4 14h24v-2h-4V9h-5V7h-5v2H8v3H4z" />
					<path className="gem" fill="#29bfaf" d="M13 8h6v4h-6z" />
				</g>
			) : (
				<>
					<path fill="#dc7232" d="M5 11h2V9h18v2h2v3H5z" />
					<path fill="#ffcf40" d="M7 9h3v5H7zM22 9h3v5h-3zM4 13h24v2H4z" />
					<path fill="#ffed92" d="M10 10h12v1H10z" />
				</>
			)}
			<path fill="#382436" d="M12 14h8v8h-8z" />
			<path fill="#ffdd62" d="M13 15h6v6h-6z" />
			<path fill="#382436" d="M15 16h2v4h-2z" />
			<path
				className="sparkles"
				fill="#ffbd28"
				d="M2 3h1v5H2zM0 5h5v1H0zM27 0h1v5h-1zM25 2h5v1h-5z"
			/>
		</svg>
	);
}
