import { LanguageContext } from "../../../shared/i18n/language.ts";
import { Workspace } from "../Workspace/Workspace.tsx";
import { useSession } from "../../hooks/useSession.ts";
import { useAppLanguage } from "../../hooks/useAppLanguage.ts";
import { LoadingTrail } from "../../../shared/ui/LoadingTrail/LoadingTrail.tsx";

export function App() {
	const { language, change } = useAppLanguage();
	const { session, setSession, ready, online, space } = useSession();
	return (
		<LanguageContext.Provider value={language}>
			{ready ? (
				<Workspace
					change={change}
					key={space}
					session={session}
					update={setSession}
					online={online}
					space={space}
				/>
			) : (
				<LoadingTrail />
			)}
		</LanguageContext.Provider>
	);
}
