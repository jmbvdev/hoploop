import type { Brief } from "../../../../domain/park-walk/brief.ts";
import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import { Picker } from "../../../../shared/ui/Picker/Picker.tsx";
import type { BriefFields } from "../../types.ts";
import { currencyFactor } from "../../utils/currency.ts";
import { toggle } from "../../utils/toggle.ts";
import { Money } from "../Money/Money.tsx";

export function SpendingStep({ brief, update }: BriefFields) {
	const { t } = useLanguage();
	const factor = currencyFactor(brief.currency);
	return (
		<>
			<h1>{t("Set a spending limit")}</h1>
			<p>
				{t(
					"Changing currency clears all amounts. Reserves use the same basis as the budget.",
				)}
			</p>
			<div className="grid">
				<Picker
					label={t("Currency")}
					name="currency"
					value={brief.currency}
					onChange={(input) =>
						update({
							currency: input as Brief["currency"],
							budget: 0,
							reserves: {
								Food: null,
								Transport: null,
								Flights: null,
								Accommodation: null,
							},
						})
					}
					options={["EUR", "HUF"].map((v) => ({ value: v, label: v }))}
				/>
				<Picker
					label={t("Budget for")}
					name="basis"
					value={brief.perPerson ? "Each person" : "Whole group"}
					onChange={(input) => update({ perPerson: input === "Each person" })}
					options={["Whole group", "Each person"].map((v) => ({
						value: v,
						label: t(v),
					}))}
				/>
			</div>
			<Money
				label={t("Budget")}
				value={brief.budget}
				currency={brief.currency}
				set={(budget) => update({ budget })}
			/>
			<input
				name="slider"
				type="range"
				aria-label={t("Budget slider")}
				min="0"
				max={Math.max(brief.budget, brief.currency === "EUR" ? 50000 : 180000)}
				step={factor}
				value={brief.budget}
				onChange={(e) => update({ budget: Number(e.target.value) })}
			/>
			<label>
				<input
					type="checkbox"
					name="tickets"
					checked={brief.includeTickets}
					onChange={(e) => update({ includeTickets: e.target.checked })}
				/>{" "}
				{t("Include paid activities")}
			</label>
			{(["Food", "Transport", "Accommodation", "Flights"] as const).map((k) => (
				<div key={k} className="row">
					<label>
						<input
							type="checkbox"
							name={k}
							checked={brief.reserves[k] !== null}
							onChange={(e) =>
								update({
									reserves: {
										...brief.reserves,
										[k]: e.target.checked ? 0 : null,
									},
									paid: brief.paid.filter((v) => v !== k),
								})
							}
						/>
						{t(k)}
					</label>
					{brief.reserves[k] !== null ? (
						<Money
							label={`${t("Reserve for")} ${t(k)}`}
							currency={brief.currency}
							value={brief.reserves[k] ?? 0}
							set={(v) => update({ reserves: { ...brief.reserves, [k]: v } })}
						/>
					) : (
						(k === "Flights" || k === "Accommodation") && (
							<label>
								<input
									name={`${k}Paid`}
									type="checkbox"
									checked={brief.paid.includes(k)}
									onChange={() => update({ paid: toggle(brief.paid, k) })}
								/>
								{t("Already paid")}
							</label>
						)
					)}
				</div>
			))}
		</>
	);
}
