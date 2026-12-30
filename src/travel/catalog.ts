export const checked = "2026-12-30";
export const exchange = {
	date: "2026-12-28",
	hundredths: 36585,
	source:
		"https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/eurofxref-graph-huf.en.html",
};
export const classes = [
	"Foodie",
	"Architect",
	"Sightseer",
	"Shutterbug",
	"Wanderer",
	"Culture Seeker",
	"Night Owl",
	"Nature Explorer",
] as const;
export const ids = [
	"heroes",
	"hall",
	"fine",
	"castle",
	"music",
	"roof",
	"zoom",
] as const;
export type Id = (typeof ids)[number];
export type Kind = (typeof classes)[number];
export type Place = {
	name: string;
	lat: number;
	lon: number;
	item: string;
	tags: Kind[];
	minutes: number;
	huf: number;
	indoor: boolean;
	hours: string;
	source: string;
	tickets?: string;
	schedule?: string;
	fact: string;
	challenge: string;
};
const park = "https://budapestinfo.hu/en/spend-the-day-in-city-park-varosliget";
const outside = "Exterior only · hours unknown";
const museum = { lat: 47.511611, lon: 19.080944, item: "Q636088" };
export const places: Record<Id, Place> = {
	heroes: {
		name: "Heroes’ Square",
		lat: 47.515306,
		lon: 19.078111,
		item: "Q299973",
		tags: ["Sightseer", "Shutterbug", "Culture Seeker"],
		minutes: 20,
		huf: 0,
		indoor: false,
		hours: outside,
		source: park,
		fact: "The Millennium Monument commemorates a thousand years since the Hungarian conquest. The square links Andrássy Avenue with City Park.",
		challenge: "Frame the central column between two figures.",
	},
	hall: {
		name: "Kunsthalle façade",
		lat: 47.514022,
		lon: 19.078678,
		item: "Q368537",
		tags: ["Architect", "Culture Seeker", "Shutterbug"],
		minutes: 15,
		huf: 0,
		indoor: false,
		hours: outside,
		source: "https://budapestinfo.hu/en/kunsthalle-en",
		fact: "Built in 1896 as a temporary exhibition hall, the Kunsthalle has a neoclassical façade and a basilica plan.",
		challenge: "Spot the repeated shapes above the entrance.",
	},
	fine: {
		name: "Museum of Fine Arts",
		lat: 47.51587,
		lon: 19.07678,
		item: "Q840886",
		tags: ["Culture Seeker", "Architect"],
		minutes: 85,
		huf: 5800,
		indoor: true,
		hours:
			"Tue–Sun 10:00–18:00 · last admission 17:00 · galleries close from 17:30",
		source: "https://www.mfab.hu/tickets/",
		schedule: "https://www.mfab.hu/offers/opening-hours/",
		fact: "The permanent galleries bring together Egyptian antiquities, classical objects and European and Hungarian art up to the late eighteenth century.",
		challenge: "Compare how two artists depicted the same material.",
	},
	castle: {
		name: "Vajdahunyad Castle",
		lat: 47.515278,
		lon: 19.081944,
		item: "Q1092030",
		tags: ["Architect", "Sightseer", "Wanderer", "Shutterbug"],
		minutes: 35,
		huf: 0,
		indoor: false,
		hours: outside,
		source: park,
		fact: "Bridges connect this island to the park. The castle combines several architectural styles and echoes a castle in Transylvania.",
		challenge: "Find two windows that look centuries apart.",
	},
	music: {
		name: "House of Music Hungary",
		lat: 47.512635,
		lon: 19.081858,
		item: "Q108325313",
		tags: ["Architect", "Nature Explorer", "Wanderer", "Shutterbug"],
		minutes: 25,
		huf: 0,
		indoor: false,
		hours: outside,
		source:
			"https://ligetbudapest.hu/en/top-locations/house-of-hungarian-music",
		fact: "Tall glass walls make the undulating roof appear to float among the trees. Concerts and exhibitions need separate tickets.",
		challenge: "Look for the point where a tree and its reflection meet.",
	},
	roof: {
		...museum,
		name: "Ethnography roof garden",
		tags: ["Nature Explorer", "Architect", "Shutterbug", "Wanderer"],
		minutes: 25,
		huf: 0,
		indoor: false,
		hours: "Public sections 24h · outside access only · minors need an adult",
		source: "https://www.neprajz.hu/en/latogatasok/green-roof.html",
		fact: "More than 7,000 square metres of planting cover the museum roof. From the public sections you can spot Heroes’ Square.",
		challenge: "Trace your route across the park from the public viewing area.",
	},
	zoom: {
		...museum,
		name: "Ethnography · Collection + ZOOM",
		tags: ["Culture Seeker", "Sightseer"],
		minutes: 70,
		huf: 4900,
		indoor: true,
		hours: "Tue–Sun 10:00–18:00 · ticket office until 17:30",
		source: "https://www.neprajz.hu/en/latogatasok/purchasing-tickets.html",
		schedule: "https://www.neprajz.hu/en/latogatasok/nyitvatartas.html",
		tickets:
			"https://www.neprajz.hu/binaries/content/assets/latogatas/nm_jegyinfok_2027_print_01.01.pdf",
		fact: "The museum pairs its collection with ZOOM, an exhibition about changing perspectives. The garden above has a separate outdoor entrance.",
		challenge:
			"Pick one object and describe how its meaning changes with context.",
	},
};
