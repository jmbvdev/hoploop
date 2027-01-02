import { useLanguage } from "../../i18n/hooks/useLanguage.ts";
import "./LoadingTrail.css";

type LoadingTrailProps = {
	label?: "Loading…" | "Loading destinations…";
	compact?: boolean;
};

export function LoadingTrail({
	label = "Loading…",
	compact = false,
}: LoadingTrailProps) {
	const { t } = useLanguage();
	return (
		<div className="loadingTrail" role="status" data-compact={compact}>
			<svg viewBox="0 0 152 58" shapeRendering="crispEdges" aria-hidden="true">
				<g fill="var(--white)" stroke="var(--ink)" strokeWidth="2">
					<path d="M12 19h4v-4h5v-4h10v4h5v4h5v5H12z" />
					<path d="M93 12h4V8h8v4h6v5H93z" />
				</g>
				<path fill="var(--ink)" d="M4 40h144v7h-7v4h-13v3H24v-3H11v-4H4z" />
				<path fill="#b77240" d="M7 43h138v2h-7v4h-13v3H27v-3H14v-4H7z" />
				<path fill="#bcf145" d="M7 42h138v3H7z" />
				<g stroke="var(--ink)" strokeWidth="2" fill="var(--jade)">
					<path d="M18 40v-6h3v-4h4v4h3v6zM31 40v-9h3v-4h4v4h3v9z" />
					<path d="M128 40V10h3v30z" />
					<path fill="var(--gold)" d="M131 12h15l-5 5 5 5h-15z" />
				</g>
				<path
					className="trailSpark"
					fill="var(--gold)"
					stroke="var(--ink)"
					d="M49 10h3v4h4v3h-4v4h-3v-4h-4v-3h4z"
				/>
				<image
					className="trailPack"
					href="/mark.svg"
					x="59"
					y="6"
					width="32"
					height="32"
				/>
				<path
					className="trailSteps"
					d="M45 37h77"
					stroke="var(--ink)"
					strokeWidth="3"
					strokeDasharray="5 6"
				/>
			</svg>
			<span>{t(label)}</span>
		</div>
	);
}
