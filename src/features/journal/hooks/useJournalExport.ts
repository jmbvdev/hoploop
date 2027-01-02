import { useState } from "react";
import { useLanguage } from "../../../shared/i18n/hooks/useLanguage.ts";
import type { Trip } from "../../../domain/library.ts";
import type { JournalEntries } from "./useJournalEntries.ts";

export function useJournalExport(
	trip: Trip,
	{ city, guide, planned, mean }: JournalEntries,
) {
	const { language } = useLanguage();
	const [exportState, setExportState] = useState<"idle" | "busy" | "error">(
		"idle",
	);
	async function download() {
		setExportState("busy");
		try {
			const { makeJournal } = await import("../utils/journalPdf.ts");
			const file = await makeJournal({
				trip,
				city,
				language,
				guide,
				planned,
				mean,
			});
			const url = URL.createObjectURL(file);
			const a = document.createElement("a");
			a.href = url;
			a.download = "Hoploop-" + city + ".pdf";
			a.click();
			setTimeout(() => URL.revokeObjectURL(url), 30000);
			setExportState("idle");
		} catch {
			setExportState("error");
		}
	}
	return { exportState, download };
}
