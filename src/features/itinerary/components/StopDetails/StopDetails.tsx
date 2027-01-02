import { StopProgress } from "../StopProgress/StopProgress.tsx";
import { TravelLink } from "../../../../shared/ui/TravelLink/TravelLink.tsx";
import { useLanguage } from "../../../../shared/i18n/hooks/useLanguage.ts";
import { ChapterArt } from "../../../../shared/city/ChapterArt/ChapterArt.tsx";
import { articleUrl } from "../../../../domain/city/community.ts";
import { missions } from "../../../../domain/city/content.ts";
import { searchUrl } from "../../../../domain/city/trip.ts";
import { PhotoLink } from "../PhotoLink/PhotoLink.tsx";
import type { ScheduleModel } from "../../hooks/useSchedule.ts";
import { Access } from "../Access/Access.tsx";

export function StopDetails({
	panel,
	stop,
	index,
	chapter,
	label,
	city,
	day,
	trip,
	source,
	update,
	next,
	journal,
	select,
}: ScheduleModel["details"]) {
	const { t, language } = useLanguage();

	const [title, challenge] = missions[stop.activity];
	return (
		<article ref={panel} tabIndex={-1} id="chapter" className="chapter">
			<div className="chapterTitle">
				<ChapterArt activity={stop.activity} />
				<div>
					<small>
						{t("Chapter")} {index + 1} · {chapter.time}
					</small>
					<h2>{chapter.place || t(title)}</h2>
				</div>
			</div>
			<p>
				{label(chapter)} ·{" "}
				{t(
					stop.place.trim()
						? "Your choice"
						: chapter.travel && chapter.travel.metres <= 800
							? "A short walk from your previous stop."
							: "Suggested stop",
				)}
			</p>
			<Access city={city} stop={chapter} day={day} />
			<div className="stopLinks">
				<PhotoLink city={trip.city} place={chapter.place || t(title)} />
				<TravelLink href={searchUrl(trip, chapter.place || t(title), language)}>
					{t("Open in Google Maps")}
				</TravelLink>
				{source && (
					<TravelLink href={articleUrl(source.page)}>Wikivoyage</TravelLink>
				)}
			</div>
			<details key={stop.activity}>
				<summary>{t("Optional challenge")} · 25 XP</summary>
				<p>
					{t(
						source ||
							(chapter.access === "outdoors" && chapter.activity === "museum")
							? "Find a detail you would show a friend. Save it in your notes."
							: challenge,
					)}
				</p>
			</details>
			{(!city || stop.place) && (
				<label>
					{t("Chosen place (optional)")}
					<input
						name="place"
						value={stop.place}
						maxLength={120}
						readOnly={stop.done}
						onChange={(e) => update({ place: e.target.value })}
					/>
				</label>
			)}
			<StopProgress
				stop={stop}
				update={update}
				next={next}
				select={select}
				journal={journal}
				noteName="note"
			/>
		</article>
	);
}
