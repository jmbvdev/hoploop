import { Picker } from "../../../../shared/ui/Picker/Picker.tsx";
import { useState, useRef } from "react";
import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import type { Guide } from "../../../../domain/city/cities.ts";
import type { Chapter } from "../../../../domain/city/itinerary.ts";
import type { WorldTrip } from "../../../../domain/city/trip.ts";
import { LocalTips } from "../LocalTips/LocalTips.tsx";
import { NearbyPlaces } from "../NearbyPlaces/NearbyPlaces.tsx";
import { TreasureDialog } from "../TreasureDialog/TreasureDialog.tsx";
import { daySuggestions } from "../../../../domain/city/sideTrips.ts";
import { Chest } from "../Chest/Chest.tsx";
import { PhotoLink } from "../PhotoLink/PhotoLink.tsx";
import { TrailPath } from "../TrailPath/TrailPath.tsx";
import "./DayExtras.css";

type Props = {
	city: Guide;
	active: number;
	trip: WorldTrip;
	chapters: Chapter[];
	save: (trip: WorldTrip) => void;
};

export function DayExtras({ city, active, trip, chapters, save }: Props) {
	const { t } = useLanguage();
	const { ideas, field, trails, first, walk } = daySuggestions(
		city,
		chapters,
		active,
	);
	const [selected, select] = useState(first?.id);
	const trail = trails.find((s) => s.id === selected);
	const dialog = useRef<HTMLDialogElement>(null);
	const found = trip.discoveries ?? [];
	const collected = trail && found.includes(trail.id);
	function reveal() {
		if (!trail) return;
		if (!collected) save({ ...trip, discoveries: [...found, trail.id] });
		dialog.current?.showModal();
	}
	return (
		<>
			<aside className="sideQuest">
				<div className="row spread">
					<strong>
						{t("Side quest")} · {t("Day")} {active + 1}
					</strong>
					{trail && (
						<small>
							{trails.filter((r) => found.includes(r.id)).length}/
							{trails.length} {t("chests opened")}
						</small>
					)}
				</div>
				{trail ? (
					<>
						<Picker
							className="selectTrail"
							label={t("Choose your expedition")}
							value={trail.id}
							onChange={(input) => select(Number(input))}
							options={trails.map((r) => ({
								value: r.id,
								label: t(r.title),
								found: found.includes(r.id),
							}))}
						/>
						<TrailPath city={city.name} points={trail.points} />
						<button
							type="button"
							className="findTreasure"
							aria-haspopup="dialog"
							onClick={reveal}
						>
							<Chest open={collected} />
							<span>
								<b>{t(collected ? "Reopen chest" : "Open chest")}</b>
								<span>{t(trail.clue)}</span>
							</span>
						</button>
						<TreasureDialog city={city} trail={trail} dialog={dialog} />
					</>
				) : walk.length >= 2 ? (
					<>
						<h2>{t("The scout’s detour")}</h2>
						<TrailPath city={city.name} points={walk} />
						<p>
							{t(
								"Look for a detail the stops have in common. Take a photo or write it in your journal.",
							)}
						</p>
					</>
				) : (
					<>
						<h2>{t("The scout’s challenge")}</h2>
						<p>
							{t(
								"Pick a stop and look for a sign of its past. Save the detail in your journal.",
							)}
						</p>
						<PhotoLink
							city={city.name}
							place={chapters.find((c) => c.dayIndex === active)?.place ?? ""}
						/>
					</>
				)}
				<small>
					{t(
						"Optional walk. Allow extra time for visits. Check access and prices separately.",
					)}
				</small>
			</aside>
			<NearbyPlaces city={city.name} trip={trip} ideas={ideas} />
			<LocalTips city={city} trip={trip} active={active} field={field} />
		</>
	);
}
