import { useState } from "react";
import type { Brief } from "../../../../domain/park-walk/brief.ts";
import { categories } from "../../../../domain/park-walk/brief.ts";
import type { Plan } from "../../../../domain/park-walk/plan.ts";
import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import { Picker } from "../../../../shared/ui/Picker/Picker.tsx";
import type { JourneyProps } from "../../types.ts";
import { currencyFactor } from "../../utils/currency.ts";

type ExpenseFormProps = {
	adventure: JourneyProps["a"];
	brief: Brief;
	plan: Plan;
	save: JourneyProps["save"];
};
export function ExpenseForm({
	adventure,
	brief,
	plan,
	save,
}: ExpenseFormProps) {
	const { t } = useLanguage();
	const step = 1 / currencyFactor(brief.currency);
	const [category, setCategory] =
		useState<(typeof categories)[number]>("Activities");
	return (
		<form
			onSubmit={(e) => {
				e.preventDefault();
				const form = e.currentTarget,
					fields = new FormData(form);
				const amount = Math.round(
					Number(fields.get("amount")) * currencyFactor(brief.currency),
				);
				save({
					...adventure,
					expenses: [
						...adventure.expenses,
						{ day: Number(fields.get("day")), category, amount },
					],
				});
				form.reset();
			}}
		>
			<div className="grid">
				<Picker
					label={t("Day")}
					name="day"
					options={plan.map((d, i) => ({ value: i, label: d.date }))}
				/>
				<Picker
					label={t("Category")}
					name="category"
					value={category}
					onChange={(input) => setCategory(input as typeof category)}
					options={categories.map((v) => ({ value: v, label: t(v) }))}
				/>
			</div>
			<label>
				{t("Group spend ·")} {brief.currency}
				<input
					name="amount"
					inputMode={step === 1 ? "numeric" : "decimal"}
					required
					type="number"
					step={step}
					min={step}
					max="1000000"
				/>
			</label>
			<button type="submit" disabled={adventure.expenses.length >= 100}>
				{t("Log expense")}
			</button>
		</form>
	);
}
