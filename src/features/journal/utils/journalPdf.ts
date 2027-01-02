import {
	PDFDocument,
	StandardFonts,
	rgb,
	type PDFFont,
	type PDFPage,
	type PDFImage,
} from "pdf-lib";
import {
	journalSections,
	type Snapshot,
	type Stamp,
} from "./journalSections.ts";

const ink = rgb(0.09, 0.16, 0.27),
	jade = rgb(0.03, 0.39, 0.32),
	gold = rgb(1, 0.8, 0.25);
const width = 595,
	height = 842,
	margin = 44,
	limit = 784;
const cities = ["madrid", "barcelona", "lisbon", "paris", "kyoto", "budapest"];
const regions = ["canals", "coast", "metro", "asia", "latin", "desert"];
async function illustration(scene: string | undefined, hero: number) {
	const tile = scene
		? Math.max(cities.indexOf(scene), regions.indexOf(scene))
		: -1;
	const landscape = new Image();
	const avatar = new Image();
	landscape.src =
		tile < 0
			? "/world.webp"
			: cities.includes(scene ?? "")
				? "/cities.webp"
				: "/regions.webp";
	avatar.src = "/hero" + hero + ".webp";
	await Promise.all([landscape.decode(), avatar.decode()]);
	const canvas = document.createElement("canvas");
	canvas.width = 1200;
	canvas.height = 390;
	const ctx = canvas.getContext("2d");
	if (!ctx) throw Error("Missing drawing context");
	const w = landscape.width / (tile < 0 ? 1 : 2),
		h = landscape.height / (tile < 0 ? 1 : 3);
	const crop = Math.min(h - 6, ((w - 6) * canvas.height) / canvas.width);
	ctx.drawImage(
		landscape,
		tile < 0 ? 3 : (tile % 2) * w + 3,
		(tile < 0 ? 0 : Math.floor(tile / 2) * h) + (h - crop) / 2,
		w - 6,
		crop,
		0,
		0,
		1200,
		390,
	);
	ctx.drawImage(avatar, 70, 100, (270 * avatar.width) / avatar.height, 270);
	return canvas.toDataURL("image/jpeg", 0.92);
}

// The six square illustrations in gear.webp are arranged in two rows of three.
const stampTiles: Record<Stamp, number> = {
	compass: 0,
	watch: 1,
	coins: 2,
	square: 3,
	market: 4,
	view: 5,
};

async function loadStamps(doc: PDFDocument, stamps: Set<Stamp>) {
	const sheet = new Image();
	sheet.src = "/gear.webp";
	await sheet.decode();
	const canvas = document.createElement("canvas");
	canvas.width = canvas.height = 96;
	const ctx = canvas.getContext("2d");
	if (!ctx) throw Error("Missing drawing context");
	const size = sheet.naturalWidth / 3;
	const images = new Map<Stamp, PDFImage>();
	for (const stamp of stamps) {
		const index = stampTiles[stamp];
		ctx.drawImage(
			sheet,
			(index % 3) * size + 3,
			Math.floor(index / 3) * size + 3,
			size - 6,
			size - 6,
			0,
			0,
			canvas.width,
			canvas.height,
		);
		images.set(stamp, await doc.embedJpg(canvas.toDataURL("image/jpeg", 0.9)));
	}
	return images;
}

type Line = {
	text: string;
	size: number;
	font: PDFFont;
	color: ReturnType<typeof rgb>;
	raster: boolean;
};
export async function makeJournal(snapshot: Snapshot) {
	const book = journalSections(snapshot);
	const doc = await PDFDocument.create();
	doc.setTitle(book.title + " · " + book.city);
	doc.setLanguage(snapshot.language);
	const normal = await doc.embedFont(StandardFonts.Helvetica);
	const bold = await doc.embedFont(StandardFonts.HelveticaBold);
	const available = new Set(normal.getCharacterSet());
	const canvas = document.createElement("canvas");
	const ctx = canvas.getContext("2d");
	if (!ctx) throw Error("Missing drawing context");
	const pen = ctx;
	const [cover, stamps] = await Promise.all([
		illustration(book.scene, book.hero).then((image) => doc.embedJpg(image)),
		loadStamps(
			doc,
			new Set(book.sections.map((section) => section.stamp)),
		).catch(() => new Map<Stamp, PDFImage>()),
	]);
	let page: PDFPage;
	let y = 0;
	function sheet() {
		page = doc.addPage([width, height]);
		page.drawRectangle({
			x: 0,
			y: 0,
			width,
			height,
			color: rgb(1, 0.995, 0.97),
		});
		page.drawText("hoploop", {
			x: margin,
			y: height - 39,
			font: bold,
			size: 16,
			color: ink,
		});
		page.drawText(book.title.toUpperCase(), {
			x: width - margin - bold.widthOfTextAtSize(book.title.toUpperCase(), 10),
			y: height - 37,
			font: bold,
			size: 10,
			color: jade,
		});
		y = 62;
		return page;
	}
	// Keep standard text searchable. Render other scripts with the device's fonts.
	function wrap(
		value: string,
		size: number,
		font = normal,
		color = ink,
		max = width - margin * 2 - 18,
	): Line[] {
		const lines: Line[] = [];
		for (const raw of value.normalize().replaceAll("\r", "").split("\n")) {
			const text = raw.trim().replace(/\s+/gu, " ");
			const raster = Array.from(text).some(
				(c) => !available.has(c.codePointAt(0) ?? 0),
			);
			const style = { size, font, color, raster };
			pen.font = (font === bold ? "bold " : "") + size * 3 + "px sans-serif";
			const measure = (s: string) =>
				raster ? pen.measureText(s).width / 3 : font.widthOfTextAtSize(s, size);
			let line = "";
			for (const word of text.split(" ")) {
				const candidate = line ? line + " " + word : word;
				if (measure(candidate) <= max) {
					line = candidate;
					continue;
				}
				if (line) lines.push({ ...style, text: line });
				line = "";
				for (const { segment } of new Intl.Segmenter().segment(word)) {
					if (measure(line + segment) > max) {
						lines.push({ ...style, text: line });
						line = "";
					}
					line += segment;
				}
			}
			lines.push({ ...style, text: line });
		}
		return lines;
	}
	const lineHeight = (line: Line) => line.size * 1.42;
	async function draw(lines: Line[], x: number) {
		for (const line of lines) {
			const { size, font, color, text, raster } = line;
			if (y + lineHeight(line) > limit) sheet();
			const baseline = height - y - size;
			if (raster) {
				canvas.width = (width - x - margin) * 3;
				canvas.height = Math.ceil(size * 4.4);
				pen.font = (font === bold ? "bold " : "") + size * 3 + "px sans-serif";
				pen.fillStyle = color === jade ? "#086552" : "#172944";
				pen.fillText(text, 0, size * 3, canvas.width);
				const image = await doc.embedPng(canvas.toDataURL());
				page.drawImage(image, {
					x,
					y: baseline + size - canvas.height / 3,
					width: canvas.width / 3,
					height: canvas.height / 3,
				});
			} else if (text)
				page.drawText(text, { x, y: baseline, size, font, color });
			y += lineHeight(line);
		}
	}
	page = sheet();
	page.drawImage(cover, {
		x: margin,
		y: height - y - 165,
		width: width - 2 * margin,
		height: 165,
	});
	y += 178;
	await draw(wrap(book.city, 32, bold), margin);
	await draw(wrap(book.caption, 13, bold, jade), margin);
	await draw(wrap(book.summary, 12), margin);
	y += 15;
	for (const [number, section] of book.sections.entries()) {
		const stamp = stamps.get(section.stamp);
		const heading = wrap(
			section.heading,
			18,
			bold,
			ink,
			width - 2 * margin - 46 - (stamp ? 36 : 0),
		);
		const headingHeight =
			heading.reduce((sum, l) => sum + lineHeight(l), 0) + 12;
		const blocks = section.items.map((item) => [
			...wrap(item.title, 13, bold),
			...(item.detail ? wrap(item.detail, 11, bold, jade) : []),
			...(item.text ? wrap(item.text, 12) : []),
		]);
		const sectionHeight =
			headingHeight +
			blocks.reduce(
				(sum, lines) =>
					sum + 12 + lines.reduce((h, line) => h + lineHeight(line), 0),
				0,
			);
		if (sectionHeight <= 360 && y + sectionHeight > limit) sheet();
		for (const [index, lines] of blocks.entries()) {
			const block = lines.reduce((sum, l) => sum + lineHeight(l), 0);
			if (y + (index === 0 ? headingHeight : 0) + Math.min(block, 180) > limit)
				sheet();
			if (index === 0) {
				page.drawRectangle({
					x: margin,
					y: height - y - 25,
					width: 29,
					height: 24,
					color: gold,
				});
				page.drawText(String(number + 1).padStart(2, "0"), {
					x: margin + 7,
					y: height - y - 18,
					size: 12,
					font: bold,
					color: ink,
				});
				if (stamp) {
					page.drawImage(stamp, {
						x: width - margin - 26,
						y: height - y - 26,
						width: 26,
						height: 26,
					});
				}
				await draw(heading, margin + 40);
				y += 12;
			}
			await draw(lines, margin + 12);
			y += 12;
		}
		y += 10;
	}
	const pages = doc.getPages();
	pages.forEach((p, i) => {
		p.drawRectangle({
			x: margin,
			y: 44,
			width: width - margin * 2,
			height: 1,
			color: rgb(0.78, 0.85, 0.82),
		});
		p.drawText("HOPLOOP  /  " + book.title.toUpperCase(), {
			x: margin,
			y: 26,
			size: 9,
			font: bold,
			color: jade,
		});
		p.drawText(i + 1 + " / " + pages.length, {
			x: width - margin - 32,
			y: 26,
			size: 10,
			font: bold,
			color: ink,
		});
	});
	return new Blob([new Uint8Array(await doc.save())], {
		type: "application/pdf",
	});
}
