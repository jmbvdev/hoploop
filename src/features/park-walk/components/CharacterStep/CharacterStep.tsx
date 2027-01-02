import { classes, ids, places } from "../../../../domain/park-walk/catalog.ts";
import { affinity } from "../../../../domain/park-walk/plan.ts";
import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import { Portrait } from "../../../../shared/ui/Portrait/Portrait.tsx";
import type { BriefFields } from "../../types.ts";
import { toggle } from "../../utils/toggle.ts";

const hints = [
	"Markets and cafés",
	"Buildings and details",
	"City icons",
	"Views and reflections",
	"Room to roam",
	"Museums and stories",
	"Evening events",
	"Gardens and green spaces",
];

export function CharacterStep({
	brief,
	update,
	onSkip,
}: BriefFields & { onSkip: () => void }) {
	const { t } = useLanguage();
	const topMatch = ids.some((id) => places[id].tags.includes(brief.primary))
		? places[
				[...ids].sort(
					(first, second) => affinity(brief, second) - affinity(brief, first),
				)[0]
			]
		: undefined;
	return (
		<>
			<div className="row">
				<button
					type="button"
					onClick={() => {
						update({ avatar: null, presentation: "" });
						onSkip();
					}}
				>
					{t("Skip character")}
				</button>
				<span>{t("Cosmetic only")}</span>
			</div>
			<details>
				<summary>{t("Customize appearance")}</summary>
				<div className="avatars">
					{classes.map((name, i) => (
						<button
							key={t(name)}
							type="button"
							aria-label={`Avatar ${i + 1}`}
							aria-pressed={i === brief.avatar}
							onClick={() => update({ avatar: i })}
						>
							<Portrait index={i} />
						</button>
					))}
				</div>
				<label>
					{t("Presentation · optional")}
					<input
						name="presentation"
						maxLength={40}
						value={brief.presentation}
						onChange={(e) => update({ presentation: e.target.value })}
					/>
				</label>
			</details>
			<h2>{t("Primary class")}</h2>
			<div className="classes">
				{classes.map((name, i) => (
					<button
						type="button"
						key={name}
						aria-pressed={name === brief.primary}
						onClick={() => update({ primary: name })}
					>
						<Portrait index={i} />
						{t(name)}
						<small>{t(hints[i])}</small>
					</button>
				))}
			</div>
			<p className="callout">
				{topMatch
					? `${t("Top match")} · ${t(topMatch.name)}`
					: t(
							"No verified venues for this class yet. Explore the park with your secondary interests.",
						)}
			</p>
			<h3>{t("Other interests in your party")}</h3>
			<div className="row">
				{classes
					.filter((c) => c !== brief.primary)
					.map((c) => (
						<button
							type="button"
							key={c}
							aria-pressed={brief.interests.includes(c)}
							onClick={() => update({ interests: toggle(brief.interests, c) })}
						>
							{t(c)}
						</button>
					))}
			</div>
		</>
	);
}
