import type { Adventure } from "../../../../domain/park-walk/adventure.ts";

import {
	available,
	type Brief,
	categories,
} from "../../../../domain/park-walk/brief.ts";
import { exchange } from "../../../../domain/park-walk/catalog.ts";
import { type Plan, total } from "../../../../domain/park-walk/plan.ts";
import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import { cash } from "../../utils/currency.ts";
import { ExpenseForm } from "../ExpenseForm/ExpenseForm.tsx";
export function Budget({
	adventure,
	brief,
	plan,
	save,
}: {
	adventure: Adventure;
	brief: Brief;
	plan: Plan;
	save: (adventure: Adventure) => void;
}) {
	const { t, language } = useLanguage();
	const cap = brief.budget * (brief.perPerson ? brief.people : 1),
		planned = cap - available(brief) + total(plan);
	const paid = adventure.expenses.reduce((v, e) => v + e.amount, 0);
	const cost = (n: number) => cash(n, brief, language);
	return (
		<details className="budget">
			<summary>
				{t("Group budget ·")} {cost(cap - planned)} {t("unallocated")}
			</summary>
			<p>
				{t("Planned")} {cost(planned)} / {cost(cap)} · {t("Spent")} {cost(paid)}{" "}
				· {t("Cash left")} {cost(cap - paid)}
			</p>
			{paid > cap && (
				<p role="alert">
					{t("Over budget by")} {cost(paid - cap)}
				</p>
			)}
			<table>
				<thead>
					<tr>
						<th>{t("Category")}</th>
						<th>{t("Plan")}</th>
						<th>{t("Actual")}</th>
					</tr>
				</thead>
				<tbody>
					{categories.map((c) => (
						<tr key={c}>
							<td>{t(c)}</td>
							<td>
								{c === "Activities"
									? cost(total(plan))
									: brief.reserves[c] === null
										? t("Excluded")
										: cost(
												(brief.reserves[c] ?? 0) *
													(brief.perPerson ? brief.people : 1),
											)}
							</td>
							<td>
								{cost(
									adventure.expenses
										.filter((e) => e.category === c)
										.reduce((s, e) => s + e.amount, 0),
								)}
							</td>
						</tr>
					))}
				</tbody>
			</table>
			{plan.map((d, i) => (
				<p key={d.date}>
					{d.date} · {t("Tickets")} {cost(total([d]))} · {t("Actual")}{" "}
					{cost(
						adventure.expenses
							.filter((e) => e.day === i)
							.reduce((s, e) => s + e.amount, 0),
					)}
				</p>
			))}
			<p>
				{t(
					"Full-price tickets for everyone. Other planned amounts are your trip reserves. Costs may change. Price ranges unavailable.",
				)}{" "}
				{brief.currency === "EUR" && (
					<a href={exchange.source} target="_blank" rel="noreferrer">
						{language === "es" ? "BCE · 1 € = 365,85" : "ECB · €1 = 365.85"} HUF
						· {exchange.date}
					</a>
				)}
			</p>
			<ExpenseForm
				adventure={adventure}
				brief={brief}
				plan={plan}
				save={save}
			/>
			{adventure.expenses.length > 0 && (
				<button
					type="button"
					onClick={() =>
						save({ ...adventure, expenses: adventure.expenses.slice(0, -1) })
					}
				>
					{t("Undo last expense")}
				</button>
			)}
		</details>
	);
}
