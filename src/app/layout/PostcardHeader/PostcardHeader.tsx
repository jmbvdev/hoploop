import { useLanguage } from "../../../shared/i18n/hooks/useLanguage.ts";
import { Icon } from "../../../shared/ui/Icon/Icon.tsx";

export function PostcardHeader({
	hero,
	onClose,
}: {
	hero: "explorer" | "hermit";
	onClose: () => void;
}) {
	const { t } = useLanguage();
	return (
		<div className="postcardSky">
			<img
				src={hero === "explorer" ? "/hero0.webp" : "/hero2.webp"}
				alt=""
				width="86"
			/>
			<button
				type="button"
				className="sheetClose"
				aria-label={t("Close")}
				onClick={onClose}
			>
				<Icon name="close" />
			</button>
		</div>
	);
}
