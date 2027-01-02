import type { ReactNode } from "react";
import { Icon } from "../Icon/Icon.tsx";

export function TravelLink({
	href,
	className,
	children,
	label,
}: {
	href: string;
	className?: string;
	children: ReactNode;
	label?: string;
}) {
	return (
		<a
			className={className ? "travelLink " + className : "travelLink"}
			href={href}
			target="_blank"
			rel="noreferrer"
			aria-label={label}
		>
			{children}
			<Icon name="external" />
		</a>
	);
}
