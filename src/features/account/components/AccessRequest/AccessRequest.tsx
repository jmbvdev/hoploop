import { Picker } from "../../../../shared/ui/Picker/Picker.tsx";
import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import { post } from "../../../../shared/api.ts";
import { type AccountActions } from "../../hooks/useAccount.ts";

export function AccessRequest({ actions }: { actions: AccountActions }) {
	const { t } = useLanguage();
	const { run, say, status } = actions;
	return (
		<section className="paper setup">
			<h1>{t("Request private demo access")}</h1>
			<p>
				{t(
					"Local test inbox only. Use fictional information. No email is sent. Requests are reviewed manually and expire after 14 days.",
				)}
			</p>
			<form
				onSubmit={(e) => {
					e.preventDefault();
					const form = e.currentTarget;
					run(async () => {
						await post("request", Object.fromEntries(new FormData(form)));
						form.reset();
						say("Request saved for local review. Access is not automatic.");
					});
				}}
			>
				<label>
					{t("Full name")}
					<input name="name" autoComplete="name" maxLength={90} required />
				</label>
				<label>
					{t("Professional email")}
					<input
						name="email"
						type="email"
						autoComplete="email"
						maxLength={160}
						required
					/>
				</label>
				<label>
					{t("Company or agency")}
					<input
						name="company"
						autoComplete="organization"
						required
						maxLength={100}
					/>
				</label>
				<Picker
					label={t("Recruiter type")}
					name="type"
					options={["Internal", "Agency", "Hiring manager", "Other"].map(
						(v) => ({ value: v, label: t(v) }),
					)}
				/>
				<label>
					{t("LinkedIn profile · optional")}
					<input type="url" name="linkedin" maxLength={160} />
				</label>
				<label>
					{t("Message · optional")}
					<textarea name="message" maxLength={300} />
				</label>
				<input hidden name="website" autoComplete="off" />
				<button className="primary" type="submit">
					{t("Request review")}
				</button>
			</form>
			<p role="status">{t(status)}</p>
		</section>
	);
}
