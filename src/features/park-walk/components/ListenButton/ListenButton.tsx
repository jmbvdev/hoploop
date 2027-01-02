import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";

type ListenButtonProps = {
	fact: string;
	onError: (message: string) => void;
};
export function ListenButton({ fact, onError }: ListenButtonProps) {
	const { t, language } = useLanguage();
	function listen() {
		const voice = speechSynthesis
			.getVoices()
			.find((v) => v.localService && v.lang.startsWith(language));
		if (!voice) {
			onError("No local English voice available.");
			return;
		}
		speechSynthesis.cancel();
		const u = new SpeechSynthesisUtterance(t(fact));
		u.voice = voice;
		speechSynthesis.speak(u);
	}
	return (
		<button type="button" onClick={listen}>
			{t("Listen locally")}
		</button>
	);
}
