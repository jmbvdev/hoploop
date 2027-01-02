import { Picker } from "../../shared/ui/Picker.tsx";
import { useLanguage } from "../../shared/i18n/language.ts";
import { useState } from "react";
import { post, message, type Session } from "../../shared/api.ts";
type Fields = {
	name: string;
	company: string;
	email: string;
	type: string;
	linkedin: string;
	message: string;
};
type Request = { id: string; data: Fields; status: string };
export function Account({
	session,
	update,
	recruit,
	clear,
	pending,
}: {
	session: Session | null;
	update: (s: Session) => void;
	recruit: boolean;
	clear: () => void;
	pending: boolean;
}) {
	const { t } = useLanguage();
	const [status, say] = useState(""),
		[requests, inbox] = useState<Request[]>([]),
		[deleting, confirmDelete] = useState(false);
	async function run(action: () => Promise<void>) {
		try {
			say("");
			await action();
		} catch (e) {
			say(message(e));
		}
	}
	async function refresh() {
		inbox(await post<Request[]>("inbox"));
	}
	if (recruit)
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
	return (
		<section className="paper setup">
			<h1>{session?.name ?? t("Your library")}</h1>
			<p>
				{t(
					"Local accounts keep private trips on this computer. The current trip, journal and draft are also saved in this browser for offline use. Avoid shared devices. Your guest trips stay separate.",
				)}
			</p>
			{!session?.name ? (
				<form
					onSubmit={(e) => {
						e.preventDefault();
						const form = e.currentTarget,
							fields = Object.fromEntries(new FormData(form)),
							op = (
								(e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement
							)?.value;
						run(async () => update(await post<Session>(op || "login", fields)));
					}}
				>
					<label>
						{t("Username")}
						<input
							name="name"
							required
							minLength={3}
							maxLength={30}
							autoComplete="username"
						/>
					</label>
					<label>
						{t("Password · at least 12 characters")}
						<input
							name="password"
							type="password"
							required
							minLength={12}
							maxLength={128}
							autoComplete="current-password"
						/>
					</label>
					<button type="submit" className="primary" value="login">
						{t("Sign in")}
					</button>
					<button type="submit" value="register">
						{t("Create free account")}
					</button>
				</form>
			) : (
				<>
					<button
						type="button"
						onClick={() =>
							run(async () => {
								if (pending)
									throw Error(
										"Pending saves. Reconnect or resolve conflicts before clearing the offline copy.",
									);
								const s = await post<Session>("logout");
								clear();
								update(s);
							})
						}
					>
						{t("Sign out and clear offline copy")}
					</button>
					<details>
						<summary>{t("Monthly pass · simulation only")}</summary>
						<p>
							{t("No payment details or charges. Test entitlement ·")}{" "}
							{session.premium ? t("Active") : t("Inactive")}
						</p>
						<div className="row">
							{["active", "canceled", "payment_failed", "expired"].map((v) => (
								<button
									type="button"
									key={v}
									onClick={() =>
										run(async () => update(await post<Session>("simulate", v)))
									}
								>
									{v === "active"
										? t("Simulate checkout")
										: t(v.replace("_", " "))}
								</button>
							))}
							<button
								type="button"
								onClick={() =>
									run(async () =>
										say((await post<{ preview: string }>("premium")).preview),
									)
								}
							>
								{t("Test access")}
							</button>
						</div>
					</details>
					<details>
						<summary>{t("Administrator")}</summary>
						{!session.admin ? (
							<form
								onSubmit={(e) => {
									e.preventDefault();
									const value = new FormData(e.currentTarget).get("secret");
									run(async () => update(await post<Session>("claim", value)));
								}}
							>
								<label>
									{t("Local admin secret")}
									<input
										type="password"
										name="secret"
										autoComplete="off"
										required
									/>
								</label>
								<button type="submit">{t("Verify")}</button>
							</form>
						) : (
							<>
								<button type="button" onClick={() => run(refresh)}>
									{t("Review requests")}
								</button>
								{requests.map((r) => (
									<article key={r.id}>
										<h3>
											{r.data.name} · {t(r.status)}
										</h3>
										<p>
											{r.data.company} · {t(r.data.type)} · {r.data.email} ·{" "}
											{r.data.linkedin}
										</p>
										<p>{r.data.message}</p>
										{(r.status === "pending"
											? ["approve", "reject"]
											: r.status === "approved"
												? ["revoke"]
												: []
										).map((op) => (
											<button
												type="button"
												key={t(op)}
												onClick={() =>
													run(async () => {
														const result = await post<{ secret?: string }>(
															op,
															r.id,
														);
														say(
															result.secret
																? t("Private link · 48 hours · 2 uses") +
																		" · " +
																		location.origin +
																		"/#invite=" +
																		result.secret
																: t("Updated"),
														);
														await refresh();
													})
												}
											>
												{op}
											</button>
										))}
									</article>
								))}
							</>
						)}
					</details>
				</>
			)}
			{deleting ? (
				<div className="callout">
					<p>
						{t(
							"Delete your local account, requests, saved routes, progress and draft? This cannot be undone.",
						)}
					</p>
					<button type="button" onClick={() => confirmDelete(false)}>
						{t("Cancel")}
					</button>
					<button
						type="button"
						onClick={() =>
							run(async () => {
								const s = await post<Session>("delete");
								clear();
								update(s);
								confirmDelete(false);
								say("Local data deleted.");
							})
						}
					>
						{t("Delete permanently")}
					</button>
				</div>
			) : (
				<button type="button" onClick={() => confirmDelete(true)}>
					{t("Delete my data")}
				</button>
			)}
			<p role="status">{t(status)}</p>
		</section>
	);
}
