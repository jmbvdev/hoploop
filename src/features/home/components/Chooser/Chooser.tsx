import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import { Icon } from "../../../../shared/ui/Icon/Icon.tsx";
import { profiles } from "../../../../domain/city/content.ts";
import { roles, type Role } from "../../../../domain/city/trip.ts";
import { TravelerCard } from "../TravelerCard/TravelerCard.tsx";
import { useTravelerKeyboard } from "../../hooks/useTravelerKeyboard.ts";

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
	const party = useTravelerKeyboard(role, choose, next);
	return (
		<section className="chooser">
			<div className="welcome">
				<h1>{t("Choose your travel style")}</h1>
				<p>{t("Each traveler has a different plan.")}</p>
			</div>
			<div className="party" ref={party}>
				{roles.map((traveler) => (
					<TravelerCard
						key={traveler}
						role={traveler}
						selected={role === traveler}
						choose={choose}
					/>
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
