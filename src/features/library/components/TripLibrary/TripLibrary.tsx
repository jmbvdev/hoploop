import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import { type Trip } from "../../../../domain/library.ts";
import { SavedTrip } from "../SavedTrip/SavedTrip.tsx";

type TripLibraryProps = {
	entries: readonly { trip: Trip }[];
	credits?: number;
	newTrip: () => void;
	view: (id: string) => void;
	openJournal: (id: string) => void;
};

export function TripLibrary({
	entries,
	credits,
	newTrip,
	view,
	openJournal,
}: TripLibraryProps) {
	const { t } = useLanguage();
	return (
		<section className="paper planner library">
			<div className="row spread">
				<h1>{t("My trips")}</h1>
				<button className="primary" type="button" onClick={newTrip}>
					{t("New trip")}
				</button>
			</div>
			{entries.length ? (
				<>
					<h2>{t("Saved adventures")}</h2>
					{entries.map(({ trip }) => (
						<SavedTrip
							key={trip.uid}
							trip={trip}
							view={view}
							openJournal={openJournal}
						/>
					))}
				</>
			) : (
				<p>
					{t("Your trips will appear here. Choose New trip to get started.")}
				</p>
			)}
			{credits !== undefined && (
				<small>
					{credits} {t("free plans left")}
				</small>
			)}
		</section>
	);
}
