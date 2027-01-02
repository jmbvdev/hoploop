import { Avatar } from "../../../../shared/city/Avatar/Avatar.tsx";
import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import { Icon } from "../../../../shared/ui/Icon/Icon.tsx";
import type { Role } from "../../../../domain/city/trip.ts";

export function TravelerCard({
	role,
	selected,
	choose,
}: {
	role: Role;
	selected: boolean;
	choose: (role: Role) => void;
}) {
	const { t } = useLanguage();
	return (
		<button
			type="button"
			className="character"
			aria-pressed={selected}
			onClick={() => choose(role)}
		>
			<span className="figure">
				{selected && (
					<svg className="pointer" aria-hidden="true" viewBox="0 0 32 23">
						<path
							d="M1 1h30v6h-4v4h-4v4h-4v4h-6v-4H9v-4H5V7H1z"
							fill="#ffce39"
							stroke="#432b18"
							strokeWidth="2"
						/>
						<path d="M3 3h26v3H3z" fill="#fff4ae" />
					</svg>
				)}
				<svg className="islet" viewBox="0 0 100 24" aria-hidden="true">
					<path
						fill="#172944"
						d="M0 6h6V3h10V0h68v3h10v3h6v8h-6v4h-9v3H72v3H27v-3H15v-3H6v-4H0z"
					/>
					<path
						fill="#b77240"
						d="M4 8h92v4h-6v4H80v3H69v2H30v-2H19v-3H9v-4H4z"
					/>
					<path
						fill="#5a932c"
						d="M3 8h6V5h10V3h62v2h10v3h6v3h-8v2H77v2H23v-2H11v-2H3z"
					/>
					<path fill="#bcf145" d="M5 8h6V6h9V3h60v3h9v2h6v2H76v2H23v-2H5z" />
				</svg>
				<Avatar role={role} />
			</span>
			<span className="name">
				{selected && <Icon name="check" />}
				{t(role)}
			</span>
		</button>
	);
}
