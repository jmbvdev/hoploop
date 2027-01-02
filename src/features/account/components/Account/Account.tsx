import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import { useState } from "react";
import { post, type Session } from "../../../../shared/api.ts";
import { useAccount } from "../../hooks/useAccount.ts";
import { AccessRequest } from "../AccessRequest/AccessRequest.tsx";
import { SignInForm } from "../SignInForm/SignInForm.tsx";
import { PassSimulation } from "../PassSimulation/PassSimulation.tsx";
import { AdminRequests } from "../AdminRequests/AdminRequests.tsx";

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
	const actions = useAccount(update);
	const { run, status, say } = actions;
	const [deleting, confirmDelete] = useState(false);
	if (recruit) return <AccessRequest actions={actions} />;
	return (
		<section className="paper setup">
			<h1>{session?.name ?? t("Your library")}</h1>
			<p>
				{t(
					"Local accounts keep private trips on this computer. The current trip, journal and draft are also saved in this browser for offline use. Avoid shared devices. Your guest trips stay separate.",
				)}
			</p>
			{!session?.name ? (
				<SignInForm actions={actions} />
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
					<PassSimulation actions={actions} session={session} />
					<AdminRequests actions={actions} session={session} />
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
