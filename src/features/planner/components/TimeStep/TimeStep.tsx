import { Picker } from "../../../../shared/ui/Picker/Picker.tsx";
import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import { capacity } from "../../../../domain/city/itinerary.ts";
import { type TripPreferences } from "../../hooks/useTripPreferences.ts";

export function TimeStep({
	schedule,
}: {
	schedule: TripPreferences["schedule"];
}) {
	const { t } = useLanguage();
	const { days, stay, hours, setHours, time, begin, missing } = schedule;
	return (
		<>
			<fieldset>
				<legend>{t("Days in town")}</legend>
				<div className="days">
					{Array.from({ length: 7 }, (_, index) => index).map((i) => (
						<button
							key={i + 1}
							type="button"
							aria-pressed={i + 1 === days}
							onClick={() => stay(i + 1)}
						>
							{i + 1}
						</button>
					))}
				</div>
			</fieldset>
			<fieldset>
				<legend>{t("Time per day")}</legend>
				<div className="hours">
					{([3, 6, 9] as const).map((h) => (
						<button
							type="button"
							key={h}
							aria-pressed={hours === h}
							onClick={() => setHours(h)}
						>
							{h} h
							<small>
								{t("Up to")} {capacity(h)} {t("stops")}
							</small>
						</button>
					))}
				</div>
			</fieldset>
			<Picker
				label={t("Start each day at")}
				name="start"
				value={time}
				onChange={(input) => begin(Number(input))}
				options={[8, 9, 10, 11, 12, 13, 14].map((n) => ({
					value: n,
					label: n + ":00",
				}))}
			/>
			{missing > 0 && (
				<p role="status">
					{missing}{" "}
					{t(
						missing === 1
							? "activity won’t fit. Add time or adjust your interests."
							: "activities won’t fit. Add time or adjust your interests.",
					)}
				</p>
			)}
		</>
	);
}
