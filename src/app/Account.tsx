import { useState } from "react";
import { post, message, type Session } from "./client.ts";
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
				<h1>Request private demo access</h1>
				<p>
					Local test inbox only. Use fictional information. No email is sent.
					Requests are reviewed manually and expire after 14 days.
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
						Full name
						<input name="name" autoComplete="name" maxLength={90} required />
					</label>
					<label>
						Professional email
						<input
							name="email"
							type="email"
							autoComplete="email"
							maxLength={160}
							required
						/>
					</label>
					<label>
						Company or agency
						<input
							name="company"
							autoComplete="organization"
							required
							maxLength={100}
						/>
					</label>
					<label>
						Recruiter type
						<select name="type">
							{["Internal", "Agency", "Hiring manager", "Other"].map((v) => (
								<option key={v}>{v}</option>
							))}
						</select>
					</label>
					<label>
						LinkedIn profile · optional
						<input type="url" name="linkedin" maxLength={160} />
					</label>
					<label>
						Message · optional
						<textarea name="message" maxLength={300} />
					</label>
					<input hidden name="website" autoComplete="off" />
					<button className="primary" type="submit">
						Request review
					</button>
				</form>
				<p role="status">{status}</p>
			</section>
		);
	return (
		<section className="paper setup">
			<h1>{session?.name ?? "Your library"}</h1>
			<p>
				Local accounts keep private trips on this computer. The current trip,
				journal and draft are also saved in this browser for offline use. Avoid
				shared devices. Your guest trips stay separate.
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
						Username
						<input
							name="name"
							required
							minLength={3}
							maxLength={30}
							autoComplete="username"
						/>
					</label>
					<label>
						Password · at least 12 characters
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
						Sign in
					</button>
					<button type="submit" value="register">
						Create free account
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
						Sign out and clear offline copy
					</button>
					<details>
						<summary>Monthly pass · simulation only</summary>
						<p>
							No payment details or charges. Test entitlement ·{" "}
							{session.premium ? "Active" : "Inactive"}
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
									{v === "active" ? "Simulate checkout" : v.replace("_", " ")}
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
								Test access
							</button>
						</div>
					</details>
					<details>
						<summary>Administrator</summary>
						{!session.admin ? (
							<form
								onSubmit={(e) => {
									e.preventDefault();
									const value = new FormData(e.currentTarget).get("secret");
									run(async () => update(await post<Session>("claim", value)));
								}}
							>
								<label>
									Local admin secret
									<input
										type="password"
										name="secret"
										autoComplete="off"
										required
									/>
								</label>
								<button type="submit">Verify</button>
							</form>
						) : (
							<>
								<button type="button" onClick={() => run(refresh)}>
									Review requests
								</button>
								{requests.map((r) => (
									<article key={r.id}>
										<h3>
											{r.data.name} · {r.status}
										</h3>
										<p>
											{r.data.company} · {r.data.type} · {r.data.email} ·{" "}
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
												key={op}
												onClick={() =>
													run(async () => {
														const result = await post<{ secret?: string }>(
															op,
															r.id,
														);
														say(
															result.secret
																? "Private link · 48 hours · 2 uses · " +
																		location.origin +
																		"/#invite=" +
																		result.secret
																: "Updated",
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
						Delete your local account, requests, saved routes, progress and
						draft? This cannot be undone.
					</p>
					<button type="button" onClick={() => confirmDelete(false)}>
						Cancel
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
						Delete permanently
					</button>
				</div>
			) : (
				<button type="button" onClick={() => confirmDelete(true)}>
					Delete my data
				</button>
			)}
			<p role="status">{status}</p>
		</section>
	);
}
