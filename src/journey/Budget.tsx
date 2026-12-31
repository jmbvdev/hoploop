import { useLanguage } from "../i18n/language.ts";
import { useState } from "react";
import { available, type Brief, categories } from "../travel/brief.ts";
import { exchange } from "../travel/catalog.ts";
import { total, type Plan } from "../travel/plan.ts";
import type { Adventure } from "../travel/adventure.ts";
export function cash(n: number, b: Brief, language = "en") {
	return new Intl.NumberFormat(language === "es" ? "es-ES" : "en-GB", {
		style: "currency",
		currency: b.currency,
		maximumFractionDigits: b.currency === "EUR" ? 2 : 0,
	}).format(n / (b.currency === "EUR" ? 100 : 1));
}
export function Budget({
	a,
	b,
	p,
	save,
}: {
	a: Adventure;
	b: Brief;
	p: Plan;
	save: (a: Adventure) => void;
}) {
	const { t, language } = useLanguage();
	const [category, set] = useState<(typeof categories)[number]>("Activities");
	const cap = b.budget * (b.perPerson ? b.people : 1),
		planned = cap - available(b) + total(p);
	const paid = a.expenses.reduce((v, e) => v + e.amount, 0);
	const cost = (n: number) => cash(n, b, language);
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
									? cost(total(p))
									: b.reserves[c] === null
										? t("Excluded")
										: cost((b.reserves[c] ?? 0) * (b.perPerson ? b.people : 1))}
							</td>
							<td>
								{cost(
									a.expenses
										.filter((e) => e.category === c)
										.reduce((s, e) => s + e.amount, 0),
								)}
							</td>
						</tr>
					))}
				</tbody>
			</table>
			{p.map((d, i) => (
				<p key={d.date}>
					{d.date} · {t("Tickets")} {cost(total([d]))} · {t("Actual")}{" "}
					{cost(
						a.expenses
							.filter((e) => e.day === i)
							.reduce((s, e) => s + e.amount, 0),
					)}
				</p>
			))}
			<p>
				{t(
					"Full-price tickets for everyone. Other planned amounts are your trip reserves. Costs may change. Price ranges unavailable.",
				)}{" "}
				{b.currency === "EUR" && (
					<a href={exchange.source} target="_blank" rel="noreferrer">
						{language === "es" ? "BCE · 1 € = 365,85" : "ECB · €1 = 365.85"} HUF
						· {exchange.date}
					</a>
				)}
			</p>
			<form
				onSubmit={(e) => {
					e.preventDefault();
					const form = e.currentTarget,
						fields = new FormData(form);
					const amount = Math.round(
						Number(fields.get("amount")) * (b.currency === "EUR" ? 100 : 1),
					);
					save({
						...a,
						expenses: [
							...a.expenses,
							{ day: Number(fields.get("day")), category, amount },
						],
					});
					form.reset();
				}}
			>
				<div className="grid">
					<label>
						{t("Day")}
						<select name="day">
							{p.map((d, i) => (
								<option key={d.date} value={i}>
									{d.date}
								</option>
							))}
						</select>
					</label>
					<label>
						{t("Category")}
						<select
							name="category"
							value={category}
							onChange={(e) => set(e.target.value as typeof category)}
						>
							{categories.map((c) => (
								<option key={c} value={c}>
									{t(c)}
								</option>
							))}
						</select>
					</label>
				</div>
				<label>
					{t("Group spend ·")} {b.currency}
					<input
						name="amount"
						required
						type="number"
						step={b.currency === "EUR" ? 0.01 : 1}
						min={b.currency === "EUR" ? 0.01 : 1}
						max="1000000"
					/>
				</label>
				<button type="submit" disabled={a.expenses.length >= 100}>
					{t("Log expense")}
				</button>
			</form>
			{a.expenses.length > 0 && (
				<button
					type="button"
					onClick={() => save({ ...a, expenses: a.expenses.slice(0, -1) })}
				>
					{t("Undo last expense")}
				</button>
			)}
		</details>
	);
}
