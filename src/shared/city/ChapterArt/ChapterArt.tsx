import { type Activity } from "../../../domain/city/trip.ts";
import { chapterArt } from "../../../domain/city/itinerary.ts";
import { Art } from "../Art/Art.tsx";

export function ChapterArt({ activity }: { activity: Activity }) {
	return <Art art={chapterArt(activity)} />;
}
