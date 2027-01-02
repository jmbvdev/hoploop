import { useLanguage } from "../i18n/language.ts";
import { Icon } from "./Icon.tsx";

export function BackButton({
	onClick,
	label = "Back",
}: {
	onClick: () => void;
	label?: string;
}) {
	const { t } = useLanguage();
	return (
		<button
			type="button"
			className="backButton"
			aria-label={t(label)}
			onClick={onClick}
		>
			<Icon name="back" />
			<span>{t(label)}</span>
		</button>
	);
}
