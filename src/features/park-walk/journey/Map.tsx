import { useLanguage } from "../../../shared/i18n/language.ts";
import { type Id, ids, places } from "../../../domain/park-walk/catalog.ts";
function point(id: Id) {
	const p = places[id];
	return [
		62 +
			(p.lon - 19.07678) * 75000 +
			(id === "roof" ? -27 : id === "zoom" ? 29 : 0),
		58 + (47.51587 - p.lat) * 83000,
	];
}
export function MapView({
	route,
	origin,
	active,
	select,
	done,
}: {
	route: Id[];
	origin: Id;
	active: Id;
	select: (id: Id) => void;
	done: Id[];
}) {
	const { t } = useLanguage();
	const line = [origin, ...route].map((id) => point(id).join(",")).join(" ");
	return (
		<div className="map">
			<svg
				viewBox="0 0 550 478"
				aria-label={t(
					"City Park schematic. Choose numbered stops or use the timeline below.",
				)}
			>
				<defs>
					<pattern
						id="trees"
						width="62"
						height="49"
						patternUnits="userSpaceOnUse"
					>
						<circle cx="11" cy="12" r="7" fill="#aecf91" />
						<circle cx="39" cy="36" r="5" fill="#a2c78c" />
					</pattern>
				</defs>
				<rect width="550" height="478" fill="#d6e8b0" />
				<rect width="550" height="478" fill="url(#trees)" />
				<path d="M0 50L280 478H0" fill="#f3d9b2" />
				<g stroke="#fff4d8" strokeWidth="17" fill="none">
					<path d="M0 310L162 120M0 400L540 0M0 94L263 478M323 478L550 266M0 10L375 473M150 0L550 435" />
				</g>
				<path
					d="M235 0Q176 93 245 161T436 185Q523 183 505 58L447 30Q390 35 373 102T280 79L301 0"
					fill="#82c5d0"
				/>
				<path d="M142 108L203 72 264 155 204 194Z" fill="#fdf1d5" />
				<text x="281" y="244" className="parkLabel">
					VÁROSLIGET
				</text>
				<text x="27" y="451">
					N ↑
				</text>
				<polyline
					points={line}
					fill="none"
					stroke="#fff9d8"
					strokeWidth="12"
					strokeLinejoin="round"
				/>
				<polyline
					points={line}
					fill="none"
					stroke="#184139"
					strokeWidth="5"
					strokeDasharray="7 7"
					strokeLinecap="round"
				/>
				{ids.map((id) => {
					const [x, y] = point(id),
						index = route.indexOf(id);
					return (
						<a
							key={id}
							href={`#${id}`}
							onClick={(e) => {
								e.preventDefault();
								select(id);
							}}
							aria-label={t(places[id].name)}
						>
							<title>{t(places[id].name)}</title>
							<g transform={`translate(${x} ${y})`}>
								{active === id && (
									<circle
										r="30"
										fill="#ffb448"
										stroke="#173c36"
										strokeWidth="2"
									/>
								)}
								<circle
									r={index < 0 ? 15 : 21}
									fill={
										index < 0
											? "#fffdf3"
											: done.includes(id)
												? "#16765d"
												: "#153c34"
									}
									stroke="#fffdf3"
									strokeWidth="3"
								/>
								<text
									textAnchor="middle"
									y="7"
									fill={index < 0 ? "#163f36" : "white"}
								>
									{index < 0 ? "+" : done.includes(id) ? "✓" : index + 1}
								</text>
							</g>
						</a>
					);
				})}
			</svg>
			<small>
				{t(
					"Illustrated route · north up · not for navigation. Shared museum pins offset. + shows alternatives.",
				)}
			</small>
		</div>
	);
}
