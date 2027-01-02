import { useRef, useState, useLayoutEffect } from "react";

export function useMapWidth(hasMap: boolean) {
	const graphic = useRef<SVGSVGElement>(null);
	const [width, resize] = useState(320);
	useLayoutEffect(() => {
		const node = graphic.current;
		if (!hasMap || !node) return;
		function measure() {
			if (node?.clientWidth) resize(node.clientWidth);
		}
		measure();
		const observer = new ResizeObserver(measure);
		observer.observe(node);
		return () => observer.disconnect();
	}, [hasMap]);
	return { graphic, width };
}
