import { useEffect, useState } from "react";
import type { Listing } from "../../../domain/city/community.ts";
let request: Promise<Listing[]> | undefined;
function load() {
	request ??= fetch("/destinations.json")
		.then(async (response) => {
			if (!response.ok) throw Error("Catalogue unavailable");
			const { guides } = await response.json();
			if (!Array.isArray(guides)) throw Error("Invalid catalogue");
			return guides as Listing[];
		})
		.catch((error) => {
			request = undefined;
			throw error;
		});
	return request;
}
export function useCatalog() {
	const [list, set] = useState<Listing[] | null>(null);
	useEffect(() => {
		let active = true;
		load().then(
			(items) => {
				if (active) set(items);
			},
			() => {
				if (active) set([]);
			},
		);
		return () => {
			active = false;
		};
	}, []);
	return list;
}
