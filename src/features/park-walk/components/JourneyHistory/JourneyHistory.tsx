import { checked, places } from "../../../../domain/park-walk/catalog.ts";
import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import type { ParkJourney } from "../../hooks/useParkJourney.ts";
export function JourneyHistory({ adventure }: Pick<ParkJourney, "adventure">) {
	const { t } = useLanguage();
	return (
		<>
			<details>
				<summary>
					{t("Travel journal ·")} {adventure.done.length}
				</summary>
				{adventure.done.map((id) => (
					<article key={id}>
						<h3>{t(places[id].name)}</h3>
						<p>{t(places[id].fact)}</p>
						<p>{adventure.notes[id]}</p>
						<a href={places[id].source}>
							{t("Source ·")} {checked}
						</a>
					</article>
				))}
			</details>
			<details>
				<summary>
					{t("Route history ·")} {adventure.history.length}
				</summary>
				{adventure.history.map((h, i) => (
					<p
						key={JSON.stringify(
							adventure.history.slice(0, i + 1).map((r) => [r.label, r.order]),
						)}
					>
						{i + 1} · {t(h.label)} ·{" "}
						{h.order
							.flat()
							.map((id) => t(places[id].name))
							.join(" → ")}
					</p>
				))}
			</details>
		</>
	);
}
