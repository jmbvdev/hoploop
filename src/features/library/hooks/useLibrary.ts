import { useCallback, useEffect, useRef, useState } from "react";
import { type Trip, parseTrip, reconcile } from "../../../domain/library.ts";
import { read, write } from "../../../shared/storage.ts";
import { post, message } from "../../../shared/api.ts";
type Entry = { trip: Trip; version: number; dirty?: boolean };
export function useLibrary(space: string, signed: boolean, online: boolean) {
	const storage = `hop.v1.${space}`;
	const [entries, set] = useState<Entry[]>(() =>
		read<Entry[]>(storage, []).filter((e) => {
			try {
				parseTrip(e.trip);
				return true;
			} catch {
				return false;
			}
		}),
	);
	const [status, say] = useState(""),
		[conflict, hold] = useState<Entry | null>(null);
	const [ready, start] = useState(false);
	const busy = useRef(false),
		latest = useRef(entries),
		alive = useRef(true);
	const replace = useCallback(
		(rows: Entry[]) => {
			if (!alive.current) return;
			latest.current = rows;
			set(rows);
			if (!write(storage, rows))
				say("Offline storage failed. Export before closing.");
		},
		[storage],
	);
	function save(trip: Trip) {
		const rest = latest.current.filter((e) => e.trip.uid !== trip.uid);
		replace([
			{
				trip,
				version:
					latest.current.find((e) => e.trip.uid === trip.uid)?.version ?? 0,
				dirty: true,
			},
			...rest,
		]);
	}
	function clear() {
		alive.current = false;
		localStorage.removeItem(storage);
		localStorage.removeItem(`hop.draft.v1.${space}`);
		localStorage.removeItem(`hop.demo.${space}`);
	}
	useEffect(() => {
		alive.current = true;
		return () => {
			alive.current = false;
		};
	}, []);
	useEffect(() => {
		if (!signed || !online) return;
		let valid = true;
		post<Entry[]>("list")
			.then((remote) => {
				if (!valid) return;
				const rows = [...latest.current];
				for (const r of remote) {
					const i = rows.findIndex((e) => e.trip.uid === r.trip.uid);
					if (i < 0) rows.push(r);
					else if (!rows[i].dirty && rows[i].version < r.version) rows[i] = r;
				}
				replace(rows);
				start(true);
			})
			.catch((e) => say(message(e)));
		return () => {
			valid = false;
		};
	}, [signed, online, replace]);
	useEffect(() => {
		const row = entries.find((e) => e.dirty);
		if (!row || busy.current || conflict || !ready || !online || !signed)
			return;
		const timer = setTimeout(async () => {
			busy.current = true;
			try {
				const { version } = await post<{ version: number }>("save", {
					space,
					version: row.version,
					trip: row.trip,
				});
				replace(
					latest.current.map((e) =>
						e.trip.uid === row.trip.uid
							? { ...e, version, dirty: e.trip !== row.trip }
							: e,
					),
				);
				say("");
			} catch (e) {
				if ((e as { status?: number }).status === 409) {
					try {
						const remote = (await post<Entry[]>("list")).find(
							(r) => r.trip.uid === row.trip.uid,
						);
						if (!remote) throw e;
						const local = latest.current.find(
							(r) => r.trip.uid === row.trip.uid,
						);
						if (local) {
							try {
								const merged = reconcile(local.trip, remote.trip);
								replace(
									latest.current.map((r) =>
										r === local
											? { trip: merged, version: remote.version, dirty: true }
											: r,
									),
								);
							} catch {
								hold(remote);
							}
						}
					} catch (err) {
						say(message(err));
					}
				} else say(`Saved only on this device. ${message(e)}`);
			} finally {
				busy.current = false;
			}
		}, 400);
		return () => clearTimeout(timer);
	}, [entries, conflict, ready, online, signed, space, replace]);
	return {
		entries,
		save,
		clear,
		status,
		conflict,
		fork: () => {
			if (!conflict) return;
			const local = latest.current.find(
				(e) => e.trip.uid === conflict.trip.uid,
			);
			if (!local) return;
			replace([
				{
					trip: { ...local.trip, uid: crypto.randomUUID() },
					dirty: true,
					version: 0,
				},
				...latest.current.map((e) => (e === local ? conflict : e)),
			]);
			hold(null);
		},
		resolve: () => {
			if (!conflict) return;
			replace(
				latest.current.map((e) =>
					e.trip.uid === conflict.trip.uid ? conflict : e,
				),
			);
			hold(null);
		},
	};
}
