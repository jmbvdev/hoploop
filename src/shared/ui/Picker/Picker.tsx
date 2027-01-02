import { useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "../Icon/Icon.tsx";
import { usePickerMenu } from "./hooks/usePickerMenu.ts";
import "./Picker.css";

type Option = { value: string | number; label: string; found?: boolean };

export function Picker({
	label,
	className,
	name,
	options,
	value,
	onChange,
}: {
	name?: string;
	label: string;
	className?: string;
	options: Option[];
	value?: string | number;
	onChange?: (value: string) => void;
}) {
	const id = useId();
	const { trigger, list, active, highlight, open } = usePickerMenu();
	const [local, setLocal] = useState<string>();
	const selected = Math.max(
		0,
		options.findIndex((o) => String(o.value) === String(value ?? local)),
	);
	const typed = useRef({ key: "", time: 0 });
	function pick(index: number) {
		const result = String(options[index].value);
		setLocal(result);
		onChange?.(result);
		highlight(null);
		trigger.current?.focus({ preventScroll: true });
	}
	return (
		<>
			{name && (
				<input type="hidden" name={name} value={options[selected].value} />
			)}
			<label className={className} htmlFor={id}>
				<span id={id + "-label"}>{label}</span>
				<button
					type="button"
					className="picker"
					id={id}
					role="combobox"
					ref={trigger}
					aria-expanded={open}
					aria-controls={open ? id + "-list" : undefined}
					aria-activedescendant={open ? id + "-" + active : undefined}
					onClick={() => highlight(open ? null : selected)}
					onKeyDown={(e) => {
						if (e.altKey || e.ctrlKey || e.metaKey) return;
						const last = options.length - 1;
						switch (e.key) {
							case "Escape":
							case "Tab":
								highlight(null);
								return;
							case "Enter":
							case " ":
								if (active !== null) pick(active);
								else highlight(selected);
								break;
							case "ArrowDown":
								highlight(
									active === null ? selected : Math.min(last, active + 1),
								);
								break;
							case "ArrowUp":
								highlight(active === null ? selected : Math.max(0, active - 1));
								break;
							case "Home":
								highlight(0);
								break;
							case "End":
								highlight(last);
								break;
							default: {
								if (e.key.length !== 1) return;
								const now = Date.now();
								const key =
									(now - typed.current.time > 550 ? "" : typed.current.key) +
									e.key.toLowerCase();
								typed.current = { key, time: now };
								const match = options.findIndex((o) =>
									o.label.toLowerCase().startsWith(key),
								);
								if (match !== -1) highlight(match);
							}
						}
						e.preventDefault();
					}}
				>
					<span>
						{options[selected].label}
						{options[selected].found && " ✓"}
					</span>
					<Icon name="chevron" />
				</button>
			</label>
			{open &&
				createPortal(
					<div
						ref={list}
						role="listbox"
						aria-labelledby={id + "-label"}
						id={id + "-list"}
						className="pickerList"
					>
						{options.map((option, i) => (
							<button
								type="button"
								tabIndex={-1}
								id={id + "-" + i}
								key={option.value}
								role="option"
								aria-selected={selected === i}
								data-active={active === i}
								onMouseDown={(e) => e.preventDefault()}
								onClick={() => pick(i)}
							>
								<span>
									{option.label}
									{option.found && " ✓"}
								</span>
								{selected === i && <Icon name="check" />}
							</button>
						))}
					</div>,
					document.body,
				)}
		</>
	);
}
