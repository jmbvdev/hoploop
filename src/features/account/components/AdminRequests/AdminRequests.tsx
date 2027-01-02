import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import { post, type Session } from "../../../../shared/api.ts";
import { type AccountActions } from "../../hooks/useAccount.ts";

export function AdminRequests({
	actions,
	session,
}: {
	actions: AccountActions;
	session: Session;
}) {
	const { t } = useLanguage();
	const { run, update, say, refresh, requests } = actions;
	return (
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
						<input type="password" name="secret" autoComplete="off" required />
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
											const result = await post<{ secret?: string }>(op, r.id);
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
	);
}
