import { useRef, useState } from "react";
import { type Brief, sample } from "../../../domain/park-walk/brief.ts";
import { type Plan, plan } from "../../../domain/park-walk/plan.ts";
import {
	message,
	post,
	publicDemo,
	type Session,
} from "../../../shared/api.ts";
import { read, write } from "../../../shared/storage.ts";
import type { SetupProps } from "../types.ts";
import { useWalkRequest } from "./useWalkRequest.ts";
export function useWalkSetup({
	session,
	initial,
	space,
	invite,
	launch,
}: SetupProps) {
	const draftKey = `hop.draft.v1.${space}`;
	const [brief, setBrief] = useState<Brief>(
		() =>
			initial ??
			read(draftKey, {
				...sample,
				start: "",
				end: "",
				budget: 0,
				primary: "Wanderer",
				must: [],
				avatar: null,
				interests: [],
				reserves: { ...sample.reserves, Food: null },
			}),
	);

	const [step, setStep] = useState(0);
	const [status, setStatus] = useState("");
	const [loading, setLoading] = useState(false);
	const generationKey = useRef<string | null>(null);
	const request = useWalkRequest({
		ai: Boolean(session?.ai),
		update,
		setLoading,
		setStatus,
	});
	function update(patch: Partial<Brief>) {
		const next = { ...brief, ...patch };
		setBrief(next);
		generationKey.current = null;
		if (!initial && !write(draftKey, next))
			setStatus("Unable to save this draft locally.");
	}
	function move(n: number) {
		setStatus("");
		setStep(n);
		window.scrollTo(0, 0);
	}
	function planRequiredStops() {
		const order =
			brief.end === brief.start
				? [brief.must]
				: [brief.must.slice(0, 1), brief.must.slice(1)];
		try {
			launch(brief, plan({ ...brief, must: [] }, { order }));
		} catch {
			setStatus(
				"For manual mode choose required stops in order, at least one per day. Check costs and times.",
			);
		}
	}

	async function generate() {
		setLoading(true);
		try {
			const preview = plan(brief);
			if (publicDemo || initial) {
				launch(brief, preview);
				return;
			}
			// Reuse the key on retries until the traveler changes the brief.
			generationKey.current ??= crypto.randomUUID();
			const result = await post<{ chapters: Plan; session: Session }>(
				"generate",
				{ brief, key: generationKey.current, invite: invite || undefined },
			);
			launch(brief, result.chapters, result.session);
		} catch (e) {
			setStatus(message(e));
		} finally {
			setLoading(false);
		}
	}

	return {
		brief,
		step,
		status,
		loading,
		update,
		move,
		generate,
		planRequiredStops,
		request,
	};
}
