import { publicDemo } from "../../../../shared/api.ts";
import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import { countryName } from "../../../../domain/city/trip.ts";
import { Icon } from "../../../../shared/ui/Icon/Icon.tsx";
import type { DestinationSearch } from "../../hooks/useDestinationSearch.ts";
import { LoadingTrail } from "../../../../shared/ui/LoadingTrail/LoadingTrail.tsx";

export function CitySearch({
	destinations,
	guide,
	onContinue,
}: {
	destinations: DestinationSearch;
	guide: () => void;
	onContinue: () => void;
}) {
	const { language, t } = useLanguage();
	const {
		ready,
		query,
		updateQuery,
		results,
		visible,
		currentOption,
		select,
		showMore,
		list,
		current,
	} = destinations;
	return (
		<form
			onSubmit={(e) => {
				e.preventDefault();
				if (ready) onContinue();
			}}
		>
			<label className="citySearch">
				<Icon name="pin" />
				<input
					name="city"
					type="search"
					enterKeyHint="go"
					autoCapitalize="words"
					autoComplete="off"
					maxLength={80}
					aria-label={t("Find a city, island or town")}
					placeholder={t("Search destinations")}
					value={query}
					onChange={(e) => updateQuery(e.target.value)}
				/>
			</label>
			<div className="cityChoices">
				{results.slice(0, visible).map((c) => (
					<button
						type="button"
						key={c.name}
						aria-pressed={currentOption === c}
						onClick={() => select(c.name)}
					>
						{c.scene ? (
							<span
								aria-hidden="true"
								className="panorama"
								data-scene={c.scene}
							/>
						) : (
							<Icon name="pin" />
						)}
						<span>
							{t(c.name)}
							<small>{countryName(c.code, language)}</small>
						</span>
						{currentOption === c && <Icon name="check" />}
					</button>
				))}
			</div>
			{results.length > visible && (
				<button type="button" className="browse" onClick={showMore}>
					{t("More destinations")} <Icon name="down" />
				</button>
			)}
			{list?.length === 0 && (
				<p role="status">
					{t(
						"Only the six illustrated guides are available. The rest of the catalog didn’t load.",
					)}
				</p>
			)}
			{!current && !list && (
				<LoadingTrail compact label="Loading destinations…" />
			)}
			{!current && list && (
				<p role="status">
					{t(
						"There’s no guide for this destination yet. Choose activities and look up places on the map. Prices and walking distances aren’t available.",
					)}
				</p>
			)}
			<button type="submit" className="primary" disabled={!ready}>
				{t("Plan my trip")} <Icon name="arrow" />
			</button>
			{!publicDemo && current?.scene === "budapest" && (
				<button type="button" className="parkLink" onClick={guide}>
					{t("Plan a walk in Budapest")}
				</button>
			)}
		</form>
	);
}
