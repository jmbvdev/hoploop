import { useEffect, useLayoutEffect, useRef, useState } from "react";

export function usePickerMenu() {
	const trigger = useRef<HTMLButtonElement>(null);
	const list = useRef<HTMLDivElement>(null);
	const [active, highlight] = useState<number | null>(null);
	const open = active !== null;
	useLayoutEffect(() => {
		if (!open) return;
		const viewport = window.visualViewport;
		function position() {
			const box = trigger.current?.getBoundingClientRect();
			const menu = list.current;
			if (!box || !menu) return;
			// A mobile keyboard can shrink the visible area without resizing the page.
			const top = viewport?.offsetTop ?? 0;
			const bottom = top + (viewport?.height ?? window.innerHeight);
			const below = bottom - box.bottom - 16;
			const above = box.top - top - 16;
			const up = below < 240 && above > below;
			Object.assign(menu.style, {
				width: box.width + "px",
				left: box.left + "px",
				maxHeight: Math.min(300, Math.max(80, up ? above : below)) + "px",
				top: up ? "auto" : box.bottom + 6 + "px",
				bottom: up ? window.innerHeight - box.top + 6 + "px" : "auto",
			});
		}
		position();
		viewport?.addEventListener("resize", position);
		viewport?.addEventListener("scroll", position);
		window.addEventListener("resize", position);
		window.addEventListener("scroll", position, true);
		return () => {
			viewport?.removeEventListener("resize", position);
			viewport?.removeEventListener("scroll", position);
			window.removeEventListener("resize", position);
			window.removeEventListener("scroll", position, true);
		};
	}, [open]);
	useLayoutEffect(() => {
		if (active !== null)
			list.current?.children[active]?.scrollIntoView({ block: "nearest" });
	}, [active]);
	useEffect(() => {
		if (!open) return;
		function outside(e: Event) {
			if (
				e.target instanceof Node &&
				!trigger.current?.contains(e.target) &&
				!list.current?.contains(e.target)
			)
				highlight(null);
		}
		document.addEventListener("pointerdown", outside);
		document.addEventListener("focusin", outside);
		return () => {
			document.removeEventListener("pointerdown", outside);
			document.removeEventListener("focusin", outside);
		};
	}, [open]);
	return { trigger, list, active, highlight, open };
}
