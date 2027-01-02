import { BackButton } from "../../../../shared/ui/BackButton/BackButton.tsx";
import { useState, useRef } from "react";
import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import { Scene } from "../../../../shared/city/Scene/Scene.tsx";
import { Art } from "../../../../shared/city/Art/Art.tsx";
import { TripQuestions } from "../TripQuestions/TripQuestions.tsx";
import { type Role, type WorldTrip } from "../../../../domain/city/trip.ts";
import { useDestinationSearch } from "../../hooks/useDestinationSearch.ts";
import { CitySearch } from "../CitySearch/CitySearch.tsx";
import { steps } from "../../utils/steps.ts";
import "./Destination.css";

export function Destination({
	role,
	back,
	start,
	guide,
}: {
	role: Role;
	back: () => void;
	start: (trip: WorldTrip) => void;
	guide: () => void;
}) {
	const { t } = useLanguage();
	const destinations = useDestinationSearch();
	const { ready, current, city } = destinations;
	const [step, move] = useState(0);
	const heading = useRef<HTMLHeadingElement>(null);
	function go(index: number) {
		if (index < 0) {
			back();
			return;
		}
		move(index);
		window.scrollTo(0, 0);
		requestAnimationFrame(() =>
			heading.current?.focus({ preventScroll: true }),
		);
	}
	const { question, hint, art } = steps[step];
	return (
		<section className="cityQuest">
			<div className="questNav">
				<BackButton onClick={() => go(step - 1)} />
				<nav className="pathSteps" aria-label={t("Trip settings")}>
					{steps.map(({ label }, i) => (
						<button
							key={label}
							type="button"
							disabled={i !== 0 && !ready}
							aria-current={i === step ? "step" : undefined}
							onClick={() => go(i)}
						>
							{t(label)}
						</button>
					))}
				</nav>
			</div>
			<div className="story">
				<div className="setting">
					<Scene
						role={role}
						title={current ? t(city) : city || t("New trip")}
						scene={current?.scene}
					/>
					<div className="speaker">
						<Art art={art} />
						<div>
							<strong>{t(role)}</strong>
							<p>{t(hint)}</p>
						</div>
					</div>
				</div>
				<div className="question">
					<h1 tabIndex={-1} ref={heading}>
						{t(question)}
					</h1>
					{step === 0 && (
						<CitySearch
							destinations={destinations}
							guide={guide}
							onContinue={() => go(1)}
						/>
					)}
					<div hidden={step === 0}>
						<TripQuestions
							role={role}
							city={current}
							name={city}
							step={step || 1}
							go={go}
							start={start}
						/>{" "}
					</div>
				</div>
			</div>
		</section>
	);
}
