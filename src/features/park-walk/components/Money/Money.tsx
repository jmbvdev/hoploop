import { currencyFactor } from "../../utils/currency.ts";
export function Money({
	value,
	set,
	currency,
	label,
}: {
	value: number;
	set: (v: number) => void;
	currency: string;
	label: string;
}) {
	const factor = currencyFactor(currency);
	return (
		<label>
			{label} · {currency}
			<input
				name={label}
				type="number"
				inputMode={factor === 1 ? "numeric" : "decimal"}
				step={1 / factor}
				min="0"
				max={100000000 / factor}
				value={value / factor || ""}
				placeholder="0"
				onChange={(e) => set(Math.round(Number(e.target.value) * factor))}
			/>
		</label>
	);
}
