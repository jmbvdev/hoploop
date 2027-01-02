import "./Art.css";

export function Art({ art }: { art: string }) {
	return <span aria-hidden="true" className="chapterArt" data-art={art} />;
}
