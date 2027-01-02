import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import { download } from "../../../../shared/storage.ts";
import type { useLibrary } from "../../hooks/useLibrary.ts";

type SyncNoticeProps = {
	online: boolean;
	library: Pick<
		ReturnType<typeof useLibrary>,
		"entries" | "conflict" | "status" | "fork" | "resolve"
	>;
};

export function SyncNotice({ online, library }: SyncNoticeProps) {
	const { t } = useLanguage();
	return (
		<>
			{!online && (
				<p className="callout" role="status">
					{t("Offline · saved snapshot only. Changes stay on this device.")}
				</p>
			)}
			{library.status && <p role="status">{t(library.status)}</p>}
			{library.conflict && (
				<div className="callout">
					{t("Different edits found. Sync paused.")}{" "}
					<button
						type="button"
						onClick={() =>
							download(
								library.entries.find(
									(e) => e.trip.uid === library.conflict?.trip.uid,
								)?.trip,
							)
						}
					>
						{t("Export private backup")}
					</button>
					<button type="button" onClick={library.fork}>
						{t("Keep both as separate trips")}
					</button>
					<button type="button" onClick={library.resolve}>
						{t("Discard device changes and use server copy")}
					</button>
				</div>
			)}
		</>
	);
}
