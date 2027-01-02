import { publicDemo } from "../../../../shared/api.ts";
import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import type { useWalkRequest } from "../../hooks/useWalkRequest.ts";

type TravelRequestProps = {
	request: ReturnType<typeof useWalkRequest>;
	loading: boolean;
};
export function TravelRequest({ request, loading }: TravelRequestProps) {
	const { t } = useLanguage();
	const {
		ai,
		text,
		changeText,
		canSpeak,
		speak,
		listening,
		extract,
		suggestions,
		apply,
	} = request;
	return (
		<details>
			<summary>{t("Type or speak a request")}</summary>
			<p>
				{t("Only on-device dictation is allowed. No audio is saved.")}{" "}
				{publicDemo
					? t("Text is matched against keywords on your device.")
					: t("The optional local model sees only the text you submit.")}
			</p>
			<label>
				{t("Trip request")}
				<textarea
					name="request"
					value={text}
					maxLength={500}
					onChange={(e) => changeText(e.target.value)}
					placeholder={t(
						"Budapest on 2027-01-15, €40 for museums and architecture…",
					)}
				/>
			</label>
			<div className="row">
				{canSpeak ? (
					<button type="button" onClick={speak}>
						{listening ? t("Stop recording") : t("Speak")}
					</button>
				) : (
					<span>{t("Dictation unavailable")}</span>
				)}
				<button
					type="button"
					disabled={loading || text.length < 5}
					onClick={extract}
				>
					{loading ? t("Reading…") : t("Suggest fields")}
				</button>
			</div>
			{!ai && (
				<p>
					{t(
						"Hoploop looks for keywords on this device. Write dates as YYYY-MM-DD.",
					)}
				</p>
			)}
			{suggestions && (
				<div className="callout">
					<strong>{t("Check the details before applying them")}</strong>
					{Object.entries(suggestions).map(([k, v]) => (
						<div key={k}>
							{t(k)} ·{" "}
							{Array.isArray(v)
								? v.map(t).join(", ")
								: typeof v === "string"
									? t(v)
									: (v ?? t("Unknown"))}
						</div>
					))}
					<button type="button" onClick={() => apply(suggestions)}>
						{t("Use suggestions and review")}
					</button>
				</div>
			)}
		</details>
	);
}
