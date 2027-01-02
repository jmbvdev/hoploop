import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import { BackButton } from "../../../../shared/ui/BackButton/BackButton.tsx";
import { useWalkSetup } from "../../hooks/useWalkSetup.ts";
import type { SetupProps } from "../../types.ts";
import { CharacterStep } from "../CharacterStep/CharacterStep.tsx";
import { ReviewStep } from "../ReviewStep/ReviewStep.tsx";
import { SpendingStep } from "../SpendingStep/SpendingStep.tsx";
import { TravelRequest } from "../TravelRequest/TravelRequest.tsx";
import { TripStep } from "../TripStep/TripStep.tsx";

const steps = ["Character", "Trip", "Budget", "Review"];

export function Setup(props: SetupProps) {
	const { session, initial, invite } = props;
	const { t } = useLanguage();
	const {
		brief,
		step,
		status,
		loading,
		update,
		move,
		generate,
		planRequiredStops,
		request,
	} = useWalkSetup(props);
	return (
		<section className="paper setup">
			<div className="eyebrow">
				{t("Budapest / City Park · Step")} {step + 1} {t("of 4")}
			</div>
			<nav className="tabs">
				{steps.map((s, i) => (
					<button
						type="button"
						aria-current={i === step ? "step" : undefined}
						key={s}
						onClick={() => move(i)}
					>
						{t(s)}
					</button>
				))}
			</nav>
			{step === 0 && (
				<>
					<h1>{t("Choose your travel style")}</h1>

					<TravelRequest request={request} loading={loading} />
					<CharacterStep brief={brief} update={update} onSkip={() => move(1)} />
				</>
			)}
			{step === 1 && <TripStep brief={brief} update={update} />}
			{step === 2 && <SpendingStep brief={brief} update={update} />}
			{step === 3 && (
				<ReviewStep
					brief={brief}
					session={session}
					initial={initial}
					invite={invite}
					loading={loading}
					generate={generate}
					planRequiredStops={planRequiredStops}
				/>
			)}
			<p role="status">{t(status)}</p>
			<div className="row spread">
				{step > 0 && <BackButton onClick={() => move(step - 1)} />}
				{step < 3 && (
					<button
						className="primary"
						type="button"
						onClick={() => move(step + 1)}
					>
						{t("Continue →")}
					</button>
				)}
			</div>
		</section>
	);
}
