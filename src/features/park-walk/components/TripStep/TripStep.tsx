import { clock } from "../../../../domain/clock.ts";
import type { Brief } from "../../../../domain/park-walk/brief.ts";
import { ids, places } from "../../../../domain/park-walk/catalog.ts";
import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import { Picker } from "../../../../shared/ui/Picker/Picker.tsx";
import type { BriefFields } from "../../types.ts";
import { toggle } from "../../utils/toggle.ts";

export function TripStep({ brief, update }: BriefFields) {
	const { t } = useLanguage();
	return (
		<>
			<h1>{t("When can you explore?")}</h1>
			<p>
				{t(
					"One or two days in Városliget. Times are local to Budapest, 06:00–22:00. Allow time to get to and from the park.",
				)}
			</p>
			<div className="grid">
				<Picker
					label={t("Party")}
					name="party"
					value={brief.party}
					onChange={(input) =>
						update({
							party: input as Brief["party"],
							people: input === "Solo" ? 1 : 2,
						})
					}
					options={["Solo", "Couple", "Friends", "Family", "Custom"].map(
						(v) => ({ value: v, label: t(v) }),
					)}
				/>
				<label>
					{t("People")}
					<input
						name="people"
						inputMode="numeric"
						type="number"
						disabled={["Solo", "Couple"].includes(brief.party)}
						min="1"
						max="20"
						value={brief.people}
						onChange={(e) => update({ people: Number(e.target.value) })}
					/>
				</label>
				{(["start", "end"] as const).map((k) => (
					<label key={k}>
						{k === "start" ? t("First day") : t("Last day")}
						<input
							name={k}
							type="date"
							value={brief[k]}
							onChange={(e) =>
								update({
									[k]: e.target.value,
									...(k === "start" && !brief.end
										? { end: e.target.value }
										: {}),
								})
							}
						/>
					</label>
				))}
				{(["arrival", "departure", "from", "to"] as const).map((k, i) => (
					<label key={k}>
						{t(["Arrival", "Departure", "Daily start", "Daily end"][i])}
						<input
							name={k}
							type="time"
							value={clock(brief[k])}
							onChange={(e) => {
								const [h, m] = e.target.value.split(":").map(Number);
								if (Number.isFinite(m)) update({ [k]: h * 60 + m });
							}}
						/>
					</label>
				))}
				<Picker
					label={t("Starting point each day")}
					name="origin"
					value={brief.origin}
					onChange={(input) => update({ origin: input as Brief["origin"] })}
					options={ids.map((id) => ({
						value: id,
						label: t(places[id].name),
					}))}
				/>
				<Picker
					label={t("Pace")}
					name="pace"
					value={brief.pace}
					onChange={(input) => update({ pace: input as Brief["pace"] })}
					options={["Relaxed", "Balanced", "Active"].map((v) => ({
						value: v,
						label: t(v),
					}))}
				/>
				<Picker
					label={t("Getting around")}
					name="walking"
					value={brief.walking}
					onChange={(input) => update({ walking: input as Brief["walking"] })}
					options={["Walk", "Short legs", "Transit", "Step-free"].map((v) => ({
						value: v,
						label: t(v),
					}))}
				/>
			</div>
			<p>
				{t(
					"Short legs cap each estimate at 450 m. Transit and step-free access are not verified.",
				)}
			</p>
			{(["must", "avoid"] as const).map((k) => (
				<details key={k}>
					<summary>
						{k === "must" ? t("Must visit") : t("Avoid")} ({brief[k].length})
					</summary>
					<div className="row">
						{ids.map((i) => (
							<button
								type="button"
								key={i}
								aria-pressed={brief[k].includes(i)}
								onClick={() => update({ [k]: toggle(brief[k], i) })}
							>
								{t(places[i].name)}
							</button>
						))}
					</div>
				</details>
			))}
			<label>
				{t("Diet, hotel or other notes · for your reference only")}
				<textarea
					name="notes"
					maxLength={400}
					value={brief.notes}
					onChange={(e) => update({ notes: e.target.value })}
				/>
			</label>
		</>
	);
}
