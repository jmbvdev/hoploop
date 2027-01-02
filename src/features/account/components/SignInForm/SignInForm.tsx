import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import { post, type Session } from "../../../../shared/api.ts";
import type { AccountActions } from "../../hooks/useAccount.ts";

export function SignInForm({ actions }: { actions: AccountActions }) {
	const { t } = useLanguage();
	const { run, update } = actions;
	return (
		<form
			onSubmit={(e) => {
				e.preventDefault();
				const form = e.currentTarget,
					fields = Object.fromEntries(new FormData(form)),
					op = ((e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement)
						?.value;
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
					autoCapitalize="none"
					spellCheck={false}
					enterKeyHint="next"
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
					enterKeyHint="go"
				/>
			</label>
			<button type="submit" className="primary" value="login">
				{t("Sign in")}
			</button>
			<button type="submit" value="register">
				{t("Create free account")}
			</button>
		</form>
	);
}
