import type { Activity, WorldTrip } from "./trip.ts";

export type Location = [name: string, lat: number, lon: number];
export type Guide = {
	name: string;
	code: string;
	scene: string;
	currency: "EUR" | "JPY" | "HUF";
	places: Partial<Record<Activity, Location>>;
	community?: Partial<Record<Activity, { page: string; category: string }>>;
	listings?: { point: Location; category: string; page: string }[];
	local?: { activity: Activity; author: string; url: string; tip: string };
	ticket?: {
		place: Location;
		price: number;
		minimum?: number;
		url: string;
		booking: string;
	};
};

export type City = Guide &
	Required<Pick<Guide, "ticket" | "local">> & {
		places: Record<Activity, Location>;
	};
// Public streets and squares are starting points, not claims about individual businesses.
export const cities: City[] = [
	{
		name: "Madrid",
		code: "ES",
		scene: "madrid",
		currency: "EUR",
		places: {
			square: ["Plaza Mayor", 40.4154, -3.7074],
			landmark: ["Palacio Real de Madrid", 40.4179, -3.7143],
			view: ["Mirador de la Cornisa", 40.4164, -3.7147],
			market: ["Mercado de San Fernando", 40.4083, -3.7038],
			streetFood: ["Calle de Embajadores", 40.4087, -3.7055],
			food: ["Calle de la Cava Baja", 40.4126, -3.7093],
			bakery: ["Chocolatería San Ginés", 40.4168, -3.7071],
			craft: ["Calle de la Ribera de Curtidores", 40.4085, -3.7076],
			oldTown: ["Plaza de la Villa", 40.4154, -3.7106],
			garden: ["Jardines de Sabatini", 40.4208, -3.7136],
			cafe: ["Plaza de Oriente", 40.4182, -3.712],
			art: ["Calle de la Cebada", 40.4114, -3.7096],
			photo: ["Calle del Factor", 40.4159, -3.712],
			sunset: ["Templo de Debod", 40.424, -3.7178],
			history: ["Plaza de Cibeles", 40.4193, -3.6931],
			museum: ["Paseo del Prado", 40.414, -3.693],
			trail: ["Madrid Río", 40.4133, -3.7217],
			bookshop: ["Cuesta de Moyano", 40.41, -3.691],
			arcade: ["Gran Vía", 40.4203, -3.7058],
			theater: ["Teatro Español", 40.4146, -3.7005],
			music: ["Café Central", 40.4142, -3.7015],
		},
		local: {
			activity: "market",
			author: "Un buen día en Madrid",
			url: "https://unbuendiaenmadrid.com/5-mercados-autenticos-madrid/",
			tip: "Start in Lavapiés. Compare the tapas counters at San Fernando before choosing one.",
		},
		ticket: {
			place: ["Museo Nacional del Prado", 40.4138, -3.6921],
			price: 15,
			booking: "Check timed entry",
			url: "https://entradas.museodelprado.es/",
		},
	},
	{
		name: "Barcelona",
		code: "ES",
		scene: "barcelona",
		currency: "EUR",
		places: {
			square: ["Plaça de Catalunya", 41.387, 2.17],
			landmark: ["Plaça de Gaudí", 41.4031, 2.1769],
			view: ["Passeig de Sant Joan", 41.3971, 2.1753],
			market: ["Mercat de Santa Caterina", 41.3862, 2.1785],
			streetFood: ["Carrer de la Princesa", 41.3853, 2.181],
			food: ["Passeig del Born", 41.3841, 2.183],
			bakery: ["Pastisseria Hofmann", 41.3846, 2.1826],
			craft: ["Carrer de l’Argenteria", 41.384, 2.1796],
			oldTown: ["Plaça del Rei", 41.3843, 2.1771],
			garden: ["Parc de la Ciutadella", 41.388, 2.187],
			cafe: ["Passeig de Picasso", 41.386, 2.1849],
			art: ["El món neix en cada besada", 41.3853, 2.1752],
			photo: ["Pont del Bisbe", 41.3827, 2.176],
			sunset: ["Platja de la Barceloneta", 41.3782, 2.1927],
			history: ["Recinte Modernista de Sant Pau", 41.4128, 2.1744],
			museum: ["Avinguda de Gaudí", 41.407, 2.1749],
			trail: ["Passeig Marítim de la Barceloneta", 41.382, 2.194],
			bookshop: ["La Central del Raval", 41.3827, 2.1684],
			arcade: ["Carrer dels Tallers", 41.3848, 2.169],
			theater: ["Gran Teatre del Liceu", 41.3803, 2.1736],
			music: ["Palau de la Música Catalana", 41.3876, 2.1753],
		},
		local: {
			activity: "market",
			author: "The Barcelona Taste",
			url: "https://thebarcelonataste.com/blog/barcelona-food-markets/",
			tip: "Look for the wavy mosaic roof of Santa Caterina. Walk the aisles before stopping for a bite in El Born.",
		},
		ticket: {
			place: ["Basílica de la Sagrada Família", 41.4036, 2.1744],
			price: 26,
			booking: "Book a time slot online",
			url: "https://sagradafamilia.org/en/sagrada-familia-ticket",
		},
	},
	{
		name: "Lisbon",
		code: "PT",
		scene: "lisbon",
		currency: "EUR",
		places: {
			square: ["Praça do Comércio", 38.7075, -9.1365],
			landmark: ["Arco da Rua Augusta", 38.7085, -9.1368],
			view: ["Miradouro de Santa Luzia", 38.7117, -9.1302],
			market: ["Mercado da Ribeira", 38.7071, -9.1458],
			streetFood: ["Praça de São Paulo", 38.7081, -9.1456],
			food: ["Rua da Bica de Duarte Belo", 38.7092, -9.1467],
			bakery: ["Manteigaria Chiado", 38.7107, -9.1435],
			craft: ["Rua do Alecrim", 38.7089, -9.1433],
			oldTown: ["Largo de São Miguel", 38.7109, -9.128],
			garden: ["Jardim da Cerca da Graça", 38.718, -9.1342],
			cafe: ["Largo da Graça", 38.7175, -9.13],
			art: ["Escadinhas de São Cristóvão", 38.7135, -9.1359],
			photo: ["Miradouro das Portas do Sol", 38.7119, -9.1298],
			sunset: ["Miradouro da Graça", 38.7162, -9.1314],
			history: ["Sé de Lisboa", 38.7098, -9.1327],
			museum: ["Rua de Santa Cruz do Castelo", 38.7129, -9.1316],
			trail: ["Ribeira das Naus", 38.7062, -9.1411],
			bookshop: ["Livraria Bertrand Chiado", 38.7106, -9.1413],
			arcade: ["Rua do Norte", 38.712, -9.1436],
			theater: ["Teatro da Trindade", 38.7125, -9.1424],
			music: ["Rua do Diário de Notícias", 38.713, -9.144],
		},
		local: {
			activity: "market",
			author: "Taste of Lisboa",
			url: "https://www.tasteoflisboa.com/pt/blog/bairro-alto-vs-cais-do-sodre-where-to-eat-authentic-food-in-two-most-lively-lisbon-neighborhoods/",
			tip: "Visit the market by the river, then head uphill to Bica for coffee and a pastry.",
		},
		ticket: {
			place: ["Castelo de São Jorge", 38.7139, -9.1335],
			price: 17,
			booking: "Online or at the ticket office",
			url: "https://castelodesaojorge.pt/en/plan-your-visit/choose-your-ticket/",
		},
	},
	{
		name: "Paris",
		code: "FR",
		scene: "paris",
		currency: "EUR",
		places: {
			square: ["Place de la Concorde", 48.8656, 2.3212],
			landmark: ["Pyramide du Louvre", 48.8606, 2.3376],
			view: ["Pont des Arts", 48.8584, 2.3376],
			market: ["Rue Montorgueil", 48.8651, 2.3468],
			streetFood: ["Rue des Petits Carreaux", 48.8685, 2.3475],
			food: ["Rue Tiquetonne", 48.8655, 2.348],
			bakery: ["Pâtisserie Stohrer", 48.8657, 2.3472],
			craft: ["Passage du Grand Cerf", 48.8648, 2.349],
			oldTown: ["Place des Vosges", 48.8556, 2.3654],
			garden: ["Jardin de l’Hôtel de Sully", 48.8551, 2.364],
			cafe: ["Rue Saint-Antoine", 48.8548, 2.3638],
			art: ["Place Igor Stravinsky", 48.8602, 2.3514],
			photo: ["Pont Neuf", 48.8571, 2.3411],
			sunset: ["Esplanade du Trocadéro", 48.862, 2.2889],
			history: ["Palais Royal", 48.864, 2.3371],
			museum: ["Cour Napoléon", 48.8609, 2.3374],
			trail: ["Berges de Seine", 48.8592, 2.332],
			bookshop: ["Shakespeare and Company", 48.8526, 2.347],
			arcade: ["Passage des Panoramas", 48.8712, 2.3416],
			theater: ["Théâtre des Variétés", 48.8716, 2.3417],
			music: ["Rue des Lombards", 48.8596, 2.3482],
		},
		local: {
			activity: "bakery",
			author: "Paris ZigZag",
			url: "https://www.pariszigzag.fr/bar-restaurant/restaurant/patisserie-stohrer-paris/",
			tip: "Stop at Stohrer on rue Montorgueil and look for the house specialty, baba au rhum.",
		},
		ticket: {
			place: ["Musée du Louvre", 48.8606, 2.3376],
			minimum: 22,
			price: 32,
			booking:
				"Timed entry recommended. Required on some dates. The rate depends on EEA status.",
			url: "https://www.louvre.fr/fr/visiter/horaires-tarifs",
		},
	},
	{
		name: "Kyoto",
		code: "JP",
		scene: "kyoto",
		currency: "JPY",
		places: {
			square: ["Kyoto Imperial Palace, Kenreimon Gate", 35.0225, 135.762],
			landmark: ["Nijō Castle East Gate", 35.014, 135.751],
			view: ["Kamo River, Sanjo Bridge", 35.009, 135.7715],
			market: ["Nishiki Market", 35.005, 135.765],
			streetFood: ["Teramachi Shopping Arcade", 35.006, 135.767],
			food: ["Pontocho Alley", 35.006, 135.771],
			bakery: ["Gion Shijo", 35.0036, 135.772],
			craft: ["Teramachi Kyogoku", 35.008, 135.767],
			oldTown: ["Ninenzaka", 34.9987, 135.781],
			garden: ["Maruyama Park", 35.0035, 135.781],
			cafe: ["Hanamikoji Street", 35.0027, 135.775],
			art: ["Shirakawa Lane", 35.0053, 135.775],
			photo: ["Yasaka Pagoda", 34.9986, 135.779],
			sunset: ["Sannenzaka", 34.9973, 135.781],
			history: ["Kyoto Imperial Park", 35.021, 135.761],
			museum: ["Horikawa Street, Nijo", 35.0132, 135.752],
			trail: ["Philosopher’s Path", 35.023, 135.795],
			bookshop: ["Keibunsha Ichijoji", 35.044, 135.786],
			arcade: ["Shinkyogoku Shopping Street", 35.006, 135.768],
			theater: ["Minamiza Theatre", 35.0035, 135.7724],
			music: ["Kiyamachi Street", 35.007, 135.77],
		},
		local: {
			activity: "market",
			author: "Inside Kyoto",
			url: "https://www.insidekyoto.com/nishiki-market-downtown-kyoto",
			tip: "Look for pickled vegetables, fresh tofu and Kyoto sweets on the stalls along Nishiki.",
		},
		ticket: {
			place: ["Nijō Castle · Ninomaru-goten", 35.014, 135.751],
			price: 1300,
			booking: "Check palace opening dates",
			url: "https://nijo-jocastle.city.kyoto.lg.jp/admission/fee/?lang=en",
		},
	},
	{
		name: "Budapest",
		code: "HU",
		scene: "budapest",
		currency: "HUF",
		places: {
			square: ["Vörösmarty tér", 47.4966, 19.0505],
			landmark: ["Széchenyi lánchíd", 47.499, 19.0447],
			view: ["Batthyány tér", 47.5066, 19.0393],
			market: ["Hunyadi téri piac", 47.5051, 19.0651],
			streetFood: ["Oktogon", 47.5052, 19.0631],
			food: ["Liszt Ferenc tér", 47.5042, 19.0629],
			bakery: ["Nagymező utca", 47.503, 19.0591],
			craft: ["Andrássy út", 47.5059, 19.0643],
			oldTown: ["Szentháromság tér", 47.5021, 19.0341],
			garden: ["Európa liget", 47.5061, 19.03],
			cafe: ["Bécsi kapu tér", 47.505, 19.03],
			art: ["Erzsébetváros", 47.499, 19.063],
			photo: ["Dohány utcai zsinagóga", 47.4959, 19.0606],
			sunset: ["Vigadó tér", 47.4959, 19.0485],
			history: ["Kálvin tér", 47.4897, 19.0616],
			museum: ["Múzeum körút", 47.492, 19.0618],
			trail: ["Margitsziget", 47.521, 19.047],
			bookshop: ["Írók Boltja", 47.504, 19.0621],
			arcade: ["Gozsdu Udvar", 47.498, 19.058],
			theater: ["Madách Színház", 47.5002, 19.067],
			music: ["Király utca", 47.5, 19.059],
		},
		local: {
			activity: "market",
			author: "We Love Budapest",
			url: "https://welovebudapest.com/hely/hunyadi-teri-piac",
			tip: "Look for the temporary stalls in Hunyadi tér while the market hall is being renovated. Check the current location before going.",
		},
		ticket: {
			place: ["Magyar Nemzeti Múzeum", 47.491, 19.0625],
			price: 3500,
			booking: "Permanent exhibition. Check ticket options.",
			url: "https://mnm.hu/en/tickets",
		},
	},
];

export function cityFor(trip: Pick<WorldTrip, "country" | "city">) {
	return cities.find(
		(city) => city.code === trip.country && city.name === trip.city,
	);
}
