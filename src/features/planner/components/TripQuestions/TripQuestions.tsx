import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import { Icon } from "../../../../shared/ui/Icon/Icon.tsx";
import { type Guide } from "../../../../domain/city/cities.ts";
import { type Role, type WorldTrip } from "../../../../domain/city/trip.ts";
import { useTripPreferences } from "../../hooks/useTripPreferences.ts";
import { InterestsStep } from "../InterestsStep/InterestsStep.tsx";
import { TimeStep } from "../TimeStep/TimeStep.tsx";
import { BudgetStep } from "../BudgetStep/BudgetStep.tsx";

export function TripQuestions({
	role,
	city,
	name,
	step,
	go,
	start,
}: {
	role: Role;
	city?: Guide;
	name: string;
	step: number;
	go: (n: number) => void;
	start: (trip: WorldTrip) => void;
}) {
	const { t } = useLanguage();
	const {
		day,
		stops,
		valid,
		custom,
		choices,
		alias,
		interests,
		schedule,
		spending,
	} = useTripPreferences(role, city);
	const canContinue = step === 1 ? !custom || choices.length > 0 : valid;
	return (
		<form
			onSubmit={(e) => {
				e.preventDefault();
				if (step < 3) {
					if (canContinue) go(step + 1);
					return;
				}
				if (valid)
					start({
						uid: crypto.randomUUID(),
						city: name,
						country: city?.code ?? "",
						role,
						name: alias.trim(),
						day,
						stops,
					});
			}}
		>
			{step === 1 && (
				<InterestsStep role={role} city={city} interests={interests} />
			)}
			{step === 2 && <TimeStep schedule={schedule} />}
			{step === 3 && <BudgetStep city={city} spending={spending} />}
			{step >= 2 && !valid && (
				<div role="alert">
					<p>
						{t(
							choices.length === 0 && custom
								? "Choose at least one activity."
								: "Choose at least one activity per day or shorten the trip.",
						)}
					</p>
					<button type="button" onClick={() => go(1)}>
						{t("Edit interests")}
					</button>
				</div>
			)}
			<button type="submit" className="primary" disabled={!canContinue}>
				{t(step === 3 ? "Create my itinerary" : "Continue")}
				<Icon name="arrow" />
			</button>
		</form>
	);
}
