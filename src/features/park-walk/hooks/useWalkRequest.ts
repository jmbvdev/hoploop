import { useEffect, useRef, useState } from "react";
import type { Suggestion } from "../../../domain/park-walk/suggestion.ts";
import { message, post, publicDemo } from "../../../shared/api.ts";
import { useLanguage } from "../../../shared/i18n/hooks/useLanguage.ts";
import type { BriefFields } from "../types.ts";
import { hints as extractHints } from "../utils/hints.ts";
import { suggestionPatch } from "../utils/suggestionPatch.ts";

type Speech = {
	start: () => void;
	abort: () => void;
	processLocally?: boolean;
	lang: string;
	onresult: (e: { results: { 0: { 0: { transcript: string } } } }) => void;
	onerror: () => void;
	onend: () => void;
};
const speechWindow = window as unknown as {
	SpeechRecognition?: new () => Speech;
	webkitSpeechRecognition?: new () => Speech;
};
const recognition =
	speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;

type RequestOptions = {
	ai: boolean;
	update: BriefFields["update"];
	setLoading: (loading: boolean) => void;
	setStatus: (status: string) => void;
};

export function useWalkRequest({
	ai,
	update,
	setLoading,
	setStatus,
}: RequestOptions) {
	const { language } = useLanguage();
	const [text, setText] = useState("");
	const [listening, setListening] = useState(false);
	const [suggestions, setSuggestions] = useState<Suggestion | null>(null);
	const mic = useRef<Speech | null>(null);
	useEffect(
		() => () => {
			mic.current?.abort();
		},
		[],
	);
	function speak() {
		if (listening) {
			mic.current?.abort();
			return;
		}
		if (!recognition) return;
		const input = new recognition();
		if (!("processLocally" in input)) {
			setStatus("Private dictation is unavailable. Please type instead.");
			return;
		}
		mic.current = input;
		input.processLocally = true;
		input.lang = language === "es" ? "es-ES" : "en-US";
		input.onresult = (e) =>
			setText((t) =>
				[t, e.results[0][0].transcript].join(" ").trim().slice(0, 500),
			);
		input.onerror = () =>
			setStatus(
				"Microphone denied or local speech pack unavailable. Type instead.",
			);
		input.onend = () => setListening(false);
		try {
			input.start();
			setListening(true);
		} catch {
			setStatus("Local speech is unavailable. Type instead.");
		}
	}
	async function extract() {
		if (publicDemo || !ai) {
			setSuggestions(extractHints(text));
			return;
		}
		setLoading(true);
		setStatus("");
		try {
			const response = await post<{ draft: Suggestion }>("extract", text);
			setSuggestions(response.draft);
		} catch (e) {
			setStatus(message(e));
		} finally {
			setLoading(false);
		}
	}
	function apply(suggestion: Suggestion) {
		if (!suggestion.city) {
			setStatus("Please confirm Budapest. Other destinations are not covered.");
			return;
		}
		update(suggestionPatch(suggestion));
		setSuggestions(null);
		setStatus("Review all defaults, amounts and exclusions before generating.");
	}

	function changeText(value: string) {
		setText(value);
		setSuggestions(null);
	}
	return {
		ai,
		text,
		changeText,
		canSpeak: Boolean(recognition),
		speak,
		listening,
		extract,
		suggestions,
		apply,
	};
}
