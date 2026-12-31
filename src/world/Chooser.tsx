import { useLanguage } from "../i18n/language.ts";
import { Icon } from "../ui/Icon.tsx";
import { profiles } from "./content.ts";
import { roles, type Role } from "./trip.ts";

export function Avatar({ role }: { role: Role }) {
	return (
		<img className="traveler" alt="" src={`/hero${roles.indexOf(role)}.webp`} />
	);
}
export function Chooser({
	role,
	choose,
	next,
}: {
	role: Role;
	choose: (r: Role) => void;
	next: () => void;
}) {
	const { t } = useLanguage();
	const [title, description] = profiles[role];
	return (
		<section className="chooser">
			<div className="welcome">
				<h1>{t("Choose your travel style")}</h1>
				<p>{t("Each traveler gives you a different starting itinerary.")}</p>
			</div>
			<div className="party">
				{roles.map((r) => (
					<button
						type="button"
						className="character"
						key={r}
						aria-pressed={r === role}
						onClick={() => choose(r)}
					>
						<span className="figure">
							{r === role && (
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
							<Avatar role={r} />
						</span>
						<span className="name">
							{r === role && <Icon name="check" />}
							{t(r)}
						</span>
					</button>
				))}
			</div>
			<div className="dialogue">
				<div className="emblem">
					<Icon name="compass" />
				</div>
				<div aria-live="polite" aria-atomic="true">
					<h2>{t(title)}</h2>
					<p>{t(description)}</p>
				</div>
				<button type="button" className="primary" onClick={next}>
					{t("Choose a destination")} <Icon name="arrow" />
				</button>
			</div>
		</section>
	);
}
