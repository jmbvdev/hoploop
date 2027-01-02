import { Chest } from "../Chest/Chest.tsx";
import { Icon } from "../../../../shared/ui/Icon/Icon.tsx";
import { Modal } from "../../../../shared/ui/Modal/Modal.tsx";
import { TravelLink } from "../../../../shared/ui/TravelLink/TravelLink.tsx";
import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import type { Guide } from "../../../../domain/city/cities.ts";
import type { daySuggestions } from "../../../../domain/city/sideTrips.ts";
import { PhotoLink } from "../PhotoLink/PhotoLink.tsx";
import type { RefObject } from "react";

type TreasureDialogProps = {
	city: Guide;
	trail: ReturnType<typeof daySuggestions>["trails"][number];
	dialog: RefObject<HTMLDialogElement | null>;
};
export function TreasureDialog({ city, trail, dialog }: TreasureDialogProps) {
	const { t } = useLanguage();
	const place = trail.points.at(-1)?.[0];
	return (
		<Modal aria-labelledby="treasure-heading" ref={dialog} className="treasure">
			<div className="treasureScene">
				<div aria-hidden="true" className="panorama" data-scene={city.scene} />
				<Chest open />
				<button
					type="button"
					className="sheetClose"
					aria-label={t("Close")}
					onClick={() => dialog.current?.close()}
				>
					<Icon name="close" />
				</button>
			</div>
			<div className="loot">
				<strong>{t("Discovery unlocked")}</strong>
				<h2 id="treasure-heading">{t(trail.title)}</h2>
				<b>{place}</b>
				<p>{t(trail.fact)}</p>
				<div className="row spread">
					<TravelLink href={trail.source}>{t("Read the source")}</TravelLink>
					<PhotoLink city={city.name} place={place ?? ""} />
				</div>
				<form method="dialog">
					<button className="primary" type="submit">
						{t("Back to the map")}
					</button>
				</form>
			</div>
		</Modal>
	);
}
