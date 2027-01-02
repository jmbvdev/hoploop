import { clock } from "../../../../domain/clock.ts";
import { briefSchema } from "../../../../domain/park-walk/brief.ts";
import { places } from "../../../../domain/park-walk/catalog.ts";
import { publicDemo } from "../../../../shared/api.ts";
import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import type { BriefFields, SetupProps } from "../../types.ts";
import { currencyFactor } from "../../utils/currency.ts";

type ReviewStepProps = Pick<SetupProps, "initial" | "invite" | "session"> & {
	brief: BriefFields["brief"];
	loading: boolean;
	generate: () => void;
	planRequiredStops: () => void;
};
export function ReviewStep({
	brief,
	session,
	initial,
	invite,
	loading,
	generate,
	planRequiredStops,
}: ReviewStepProps) {
	const { t } = useLanguage();
	const factor = currencyFactor(brief.currency);
	const valid = briefSchema.safeParse(brief);
	return (
		<>
			<h1>{t("Review your adventure")}</h1>
			<h3>
				Budapest · {brief.start || t("Missing date")} — {brief.end}
			</h3>
			<p>
				{t(brief.party)} · {brief.people} · {t(brief.primary)} ·{" "}
				{brief.interests.map(t).join(", ")} · {t(brief.pace)} ·{" "}
				{t(brief.walking)}
			</p>
			<p>
				{t("Arrive")} {clock(brief.arrival)} · {t("Leave")}{" "}
				{clock(brief.departure)} · {t("Explore")} {clock(brief.from)}–
				{clock(brief.to)} {t("from")} {t(places[brief.origin].name)}
			</p>
			<p>
				{t("Required ·")}{" "}
				{brief.must.map((i) => t(places[i].name)).join(", ") || t("None")}
				<br />
				{t("Avoid ·")}{" "}
				{brief.avoid.map((i) => t(places[i].name)).join(", ") || t("None")}
			</p>
			<strong>
				{brief.budget / factor} {brief.currency}{" "}
				{brief.perPerson ? t("per person") : t("total")} ·{" "}
				{brief.includeTickets
					? t("Paid activities allowed")
					: t("Free stops only")}
			</strong>
			{Object.entries(brief.reserves).map(([k, v]) => (
				<div key={k}>
					{t(k)} ·{" "}
					{v === null
						? brief.paid.some((i) => i === k)
							? t("Prepaid")
							: t("Excluded")
						: `${v / factor} ${t("reserved")}`}
				</div>
			))}
			<p>{brief.notes}</p>
			<p>
				{t(
					"Walking estimates only. Exterior hours may be unknown. Check source links before travel. No booking.",
				)}
			</p>
			{!valid.success ? (
				<p role="alert">
					{valid.error.issues
						.map((i) =>
							t(
								i.code === "custom"
									? i.message
									: "Check your dates, group size and amounts.",
							),
						)
						.join(" · ")}
				</p>
			) : (
				<>
					<p>
						{initial
							? t("Preview changes before applying them.")
							: publicDemo
								? t("Your itinerary stays in this browser. No account needed.")
								: invite
									? t("This will use one private invitation.")
									: t(
											"One successful server plan uses one credit. Edits are free.",
										)}
					</p>
					<button
						type="button"
						className="primary"
						disabled={
							loading ||
							(!publicDemo && !initial && !invite && !session?.credits)
						}
						onClick={generate}
					>
						{loading
							? t("Planning…")
							: initial
								? t("Preview changes")
								: t("Confirm and generate")}
					</button>
					{!initial && (
						<button type="button" onClick={planRequiredStops}>
							{t("Manual · use required stops only")}
						</button>
					)}
				</>
			)}
		</>
	);
}
