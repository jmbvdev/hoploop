import type { Activity, Role } from "./trip.ts";

export const profiles: Record<Role, [string, string]> = {
	Explorer: [
		"City highlights",
		"Start in the main square, visit a landmark and take in the city from above.",
	],
	Crafter: [
		"Crafts and flavors",
		"Visit the market, peek inside a workshop and try a local specialty.",
	],
	Hermit: [
		"Slow travel",
		"Wander through the old town, find a quiet garden and linger in a café.",
	],
	Custom: [
		"Your own adventure",
		"Pick your favorite activities and give your traveler a name.",
	],
};
export const missions: Record<Activity, [string, string]> = {
	landmark: [
		"Local landmark",
		"Look for a detail you missed at first glance. What does it tell you about the place?",
	],
	market: [
		"Local market",
		"Find an ingredient you’ve never cooked with. Ask how it’s used.",
	],
	view: ["Scenic viewpoint", "Pick out a place you visited today from above."],
	craft: [
		"Craft workshop",
		"Find out how a local craftsperson turns raw material into something useful.",
	],
	art: ["Street art", "Choose a mural and find the artist’s signature."],
	garden: [
		"Public garden",
		"Sit for a minute and listen. How many different sounds can you make out?",
	],
	cafe: [
		"Quiet café",
		"Order a local favorite and write down a moment you want to remember.",
	],
	trail: [
		"Walking trail",
		"Follow a marked path and look for a plant you haven’t seen before.",
	],
	museum: [
		"Museum",
		"Pick one object and imagine a day in the life of its owner.",
	],
	food: [
		"Local restaurant",
		"Try a regional dish and write down its name in the local language.",
	],
	photo: ["Photo spot", "Photograph the same scene from two different angles."],
	bookshop: [
		"Bookshop",
		"Look for a book by a local author and read the first line.",
	],
	square: [
		"Main square",
		"Find the meeting point that locals use. What makes it easy to spot?",
	],
	streetFood: [
		"Street food",
		"Ask a vendor which dish they would order for themselves.",
	],
	bakery: ["Local bakery", "Try a local pastry and guess its ingredients."],
	sunset: [
		"Sunset viewpoint",
		"Take two shots ten minutes apart. Compare the colors in the shadows.",
	],
	oldTown: [
		"Old town",
		"Look for an old street sign. What does its name tell you about the neighborhood?",
	],
	history: [
		"Historic site",
		"Find a plaque and write down one event that happened here.",
	],
	arcade: [
		"Arcade",
		"Play a game you’ve never tried and record your first score.",
	],
	theater: [
		"Theater",
		"Check the program for a local performance you’d like to see.",
	],
	music: [
		"Live music",
		"Discover a local band and write down the name of a song to revisit.",
	],
};
