import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import { missions } from "../../../../domain/city/content.ts";
import type { Guide } from "../../../../domain/city/cities.ts";
import { themes } from "../../../../domain/city/itinerary.ts";
import {
	activities,
	type Role,
	type Theme,
} from "../../../../domain/city/trip.ts";
import { Art } from "../../../../shared/city/Art/Art.tsx";
import type { TripPreferences } from "../../hooks/useTripPreferences.ts";

const themeArt: Record<Theme, string> = {
	"City highlights": "square",
	"Crafts and flavors": "craft",
	"Slow travel": "garden",
	"Food tour": "market",
	"Photo walk": "photo",
	"A walk through history": "history",
	"Games and live music": "music",
	"Mix your own": "compass",
};

export function InterestsStep({
	role,
	city,
	interests,
}: {
	role: Role;
	city?: Guide;
	interests: TripPreferences["interests"];
}) {
	const { t } = useLanguage();
	const { theme, selectTheme, custom, choices, choose, alias, rename } =
		interests;
	return (
		<>
			<div className="themeOptions">
				{themes.map((value) => (
					<button
						type="button"
						aria-pressed={theme === value}
						key={value}
						onClick={() => selectTheme(value)}
					>
						<Art art={themeArt[value]} />
						{t(value)}
					</button>
				))}
			</div>
			{custom && (
				<>
					<div className="interestList">
						{activities
							.filter((id) => !city || city.places[id])
							.map((id) => (
								<button
									type="button"
									key={id}
									aria-pressed={choices.includes(id)}
									onClick={() =>
										choose(
											choices.includes(id)
												? choices.filter((a) => a !== id)
												: [...choices, id],
										)
									}
								>
									{city?.community ? city.places[id]?.[0] : t(missions[id][0])}
								</button>
							))}
					</div>
					{choices.length === 0 && (
						<p role="alert">{t("Choose at least one activity.")}</p>
					)}
				</>
			)}
			{role === "Custom" && (
				<label>
					{t("Traveler name (optional)")}
					<input
						name="traveler"
						autoCapitalize="words"
						enterKeyHint="next"
						value={alias}
						maxLength={32}
						onChange={(e) => rename(e.target.value)}
					/>
				</label>
			)}
		</>
	);
}
