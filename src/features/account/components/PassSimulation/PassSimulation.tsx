import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import { post, type Session } from "../../../../shared/api.ts";
import { type AccountActions } from "../../hooks/useAccount.ts";

export function PassSimulation({
	actions,
	session,
}: {
	actions: AccountActions;
	session: Session;
}) {
	const { t } = useLanguage();
	const { run, update, say } = actions;
	return (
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
						{v === "active" ? t("Simulate checkout") : t(v.replace("_", " "))}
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
	);
}
