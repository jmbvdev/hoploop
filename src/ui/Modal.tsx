import { useRef, type ComponentProps, type PointerEvent } from "react";

function outside(event: PointerEvent<HTMLDialogElement>) {
	const { left, right, top, bottom } =
		event.currentTarget.getBoundingClientRect();
	return (
		event.clientX < left ||
		event.clientX > right ||
		event.clientY < top ||
		event.clientY > bottom
	);
}

export function Modal(props: ComponentProps<"dialog">) {
	const pointer = useRef<number | null>(null);
	return (
		<dialog
			data-sheet=""
			{...props}
			closedby="any"
			onPointerDown={(event) => {
				// Older browsers lack native light dismissal. Ignore gestures that start inside.
				if (
					!("closedBy" in event.currentTarget) &&
					event.button === 0 &&
					outside(event)
				)
					pointer.current = event.pointerId;
			}}
			onPointerUp={(event) => {
				if (pointer.current === event.pointerId && outside(event))
					event.currentTarget.close();
				pointer.current = null;
			}}
			onPointerCancel={() => {
				pointer.current = null;
			}}
		/>
	);
}
