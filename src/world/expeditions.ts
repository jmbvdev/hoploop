import type { Location } from "./cities.ts";

export type Trail = {
	id: number;
	title: string;
	clue: string;
	fact: string;
	points: Location[];
	source: string;
};
type FieldGuide = {
	blog: string;
	tips: { place: string; tip: string; url: string }[];
	trails: Trail[];
};

// Independent walks. The blog links provide context for planning three days in each city.
export const expeditions: Partial<Record<string, FieldGuide>> = {
	Madrid: {
		blog: "https://www.viajeroscallejeros.com/madrid-en-3-dias/",
		tips: [
			{
				place: "Mercado de Antón Martín",
				tip: "Compare the lunch stalls behind the small square.",
				url: "https://unbuendiaenmadrid.com/5-mercados-autenticos-madrid/",
			},
			{
				place: "Mercado de Vallehermoso",
				tip: "Visit the market on Calle de Vallehermoso 36 for a taste of Chamberí.",
				url: "https://unbuendiaenmadrid.com/5-mercados-autenticos-madrid/",
			},
		],
		trails: [
			{
				id: 18,
				title: "Bronze trail",
				clue: "Look for a horse with a sealed mouth.",
				fact: "Sparrows used to slip through the mouth of Felipe III’s hollow horse and get trapped inside. A blast in 1931 revealed the bones. The mouth was later sealed.",
				points: [
					["Puerta del Sol", 40.4168, -3.7038],
					["Arco de Cuchilleros", 40.4148, -3.7084],
					["Estatua de Felipe III", 40.4154, -3.7074],
				],
				source: "https://madridsecreto.co/estatua-cementerio-pajaros/",
			},
			{
				id: 19,
				title: "Stones from two lands",
				clue: "Find the change of color in the temple walls.",
				fact: "The lighter infill was deliberate. When the temple was rebuilt, stone from Salamanca in a different shade helped distinguish the additions from the Egyptian blocks.",
				points: [
					["Plaza de España", 40.423, -3.712],
					["Monumento a Cervantes", 40.4228, -3.713],
					["Templo de Debod", 40.424, -3.7178],
				],
				source:
					"https://patrimonioypaisaje.madrid.es/portales/monumenta/es/Actuaciones-de-Conservacion-y-Mejora-del-Patrimonio-Cultural/Actuaciones-con-final-en-2016/Intervencion-en-el-Templo-de-Debod/?vgnextchannel=c1be673c8d2e9610VgnVCM1000001d4a900aRCRD&vgnextfmt=default&vgnextoid=72ef1ea33edd9610VgnVCM2000001f4a900aRCRD",
			},
			{
				id: 32,
				title: "The fallen star",
				clue: "Find the winged figure in El Retiro.",
				fact: "Ricardo Bellver’s Fallen Angel went to the Paris World’s Fair in 1878 before it reached this fountain. Madrid’s tourism guide places it at 666 metres above sea level.",
				points: [
					["Puerta de Alcalá", 40.42, -3.6888],
					["Estanque Grande del Retiro", 40.417, -3.684],
					["Fuente del Ángel Caído", 40.4094, -3.6824],
				],
				source:
					"https://www.esmadrid.com/sites/default/files/esmadrid_magazine_julio_agosto_2024.pdf#page=30",
			},
		],
	},
	Barcelona: {
		blog: "https://www.viajeroscallejeros.com/barcelona-en-3-dias/",
		tips: [
			{
				place: "Mercat de Sant Antoni",
				tip: "Explore the restored hall beyond the Gothic Quarter.",
				url: "https://thebarcelonataste.com/blog/barcelona-food-markets/",
			},
			{
				place: "Mercat de la Barceloneta",
				tip: "Look for the seafood counters in the old fishing quarter.",
				url: "https://thebarcelonataste.com/blog/barcelona-food-markets/",
			},
		],
		trails: [
			{
				id: 3,
				title: "Roman foundations",
				clue: "Look below the royal chapel.",
				fact: "Santa Àgata rests on Barcelona’s Roman city wall. The wall supported a medieval royal chapel centuries after it stopped marking the edge of Roman Barcino.",
				points: [
					["Plaça Nova", 41.3845, 2.1755],
					["Temple d’August", 41.3832, 2.1771],
					["Capella de Santa Àgata", 41.384, 2.1778],
				],
				source:
					"https://www.barcelonaturisme.com/wv3/cat/page/557/placa-del-rei.html",
			},
			{
				id: 4,
				title: "The secret sum",
				clue: "Find a grid of sixteen numbers on the Passion façade.",
				fact: "Add a row. Subirachs repeated 10 and 14 and left out 12 and 16 so the rows would add up to 33, the traditional age of Christ at his death.",
				points: [
					["Avinguda de Gaudí", 41.4071, 2.176],
					["Plaça de la Sagrada Família", 41.403, 2.1725],
					["Façana de la Passió, Sagrada Família", 41.4033, 2.1736],
				],
				source:
					"https://blog.sagradafamilia.org/en/the-magic-square-on-the-passion-facade/",
			},
			{
				id: 5,
				title: "The painted harvest",
				clue: "Read the roof like a market stall.",
				fact: "The ceramic mosaic on Santa Caterina’s roof represents fruit and vegetables. The colored waves echo the produce sold underneath.",
				points: [
					["Arc de Triomf", 41.391, 2.1806],
					["Carrer de Sant Pere Més Baix", 41.3877, 2.1786],
					["Mercat de Santa Caterina", 41.3865, 2.1787],
				],
				source:
					"https://bid.barcelonaturisme.com/wv3/es/page/471/mercado-de-santa-caterina.html",
			},
		],
	},
	Lisbon: {
		blog: "https://www.viajeroscallejeros.com/lisboa-en-3-dias/",
		tips: [
			{
				place: "Lisboa à Noite",
				tip: "Consider Rua das Gáveas 69 for a sit-down Portuguese dinner.",
				url: "https://www.tasteoflisboa.com/blog/bairro-alto-vs-cais-do-sodre-where-to-eat-authentic-food-in-two-most-lively-lisbon-neighborhoods/",
			},
			{
				place: "Praça de São Paulo",
				tip: "Try a traditional lunch near the square before the climb to Bica.",
				url: "https://www.tasteoflisboa.com/blog/bairro-alto-vs-cais-do-sodre-where-to-eat-authentic-food-in-two-most-lively-lisbon-neighborhoods/",
			},
		],
		trails: [
			{
				id: 26,
				title: "Books after the quake",
				clue: "Look for the blue tiles of a bookshop in Chiado.",
				fact: "The bookshop survived as a business even though its former home on Rua Direita ao Loreto collapsed in the 1755 earthquake. Its story spans more than one building.",
				points: [
					["Praça Luís de Camões", 38.7107, -9.1433],
					["Largo do Chiado", 38.7105, -9.1424],
					["Livraria Bertrand Chiado", 38.7108, -9.1414],
				],
				source: "https://www.bertrand.pt/online/chiado-worlds-oldest-bookstore",
			},
			{
				id: 7,
				title: "The king’s companion",
				clue: "Find the other figure on the royal pedestal.",
				fact: "José I’s bronze horse has a name of its own. Gentil, the Lusitano carved into the city’s memory by Machado de Castro, faces the Tagus with the king.",
				points: [
					["Rua Augusta", 38.71, -9.1372],
					["Arco da Rua Augusta", 38.708, -9.1374],
					["Estátua de D. José I", 38.7073, -9.1365],
				],
				source:
					"https://www.visitlisboa.com/pt-pt/locais/praca-do-comercio-terreiro-do-paco",
			},
			{
				id: 8,
				title: "Time in tiles",
				clue: "Turn your back to the river and inspect the panels.",
				fact: "One of António Quaresma’s tile panels shows what Praça do Comércio looked like before the earthquake. The other depicts the capture of São Jorge Castle.",
				points: [
					["Sé de Lisboa", 38.71, -9.1326],
					["Rua do Limoeiro", 38.711, -9.131],
					["Miradouro de Santa Luzia", 38.7116, -9.1302],
				],
				source:
					"https://www.visitlisboa.com/pt-pt/locais/miradouro-de-santa-luzia",
			},
		],
	},
	Paris: {
		blog: "https://www.viajeroscallejeros.com/paris-en-3-dias/",
		tips: [
			{
				place: "Galerie Vivienne",
				tip: "Look down for the curling mosaic patterns.",
				url: "https://www.pariszigzag.fr/insolite/lieux-insolites/beaux-sols-paris/",
			},
			{
				place: "Passage du Grand Cerf",
				tip: "Compare the geometric floor with the mosaics of Galerie Vivienne.",
				url: "https://www.pariszigzag.fr/insolite/lieux-insolites/beaux-sols-paris/",
			},
		],
		trails: [
			{
				id: 9,
				title: "The inverted prism",
				clue: "Look for a second pyramid pointing down.",
				fact: "The smaller inverted pyramid under the Carrousel uses 84 diamond-shaped panes and 28 triangles. Look for the triangles where the edges meet.",
				points: [
					["Arc de Triomphe du Carrousel", 48.861, 2.332],
					["Place du Carrousel", 48.8611, 2.333],
					["Pyramide inversée du Louvre", 48.8612, 2.3333],
				],
				source:
					"https://musee.louvre.fr/en/explore/the-palace/a-pyramid-for-a-symbol",
			},
			{
				id: 10,
				title: "Guardians of the Seine",
				clue: "Look along the outside edge of the bridge.",
				fact: "Pont Neuf was decorated with 381 carved faces. These mascarons of satyrs were meant to ward off evil spirits. Try finding two with the same expression.",
				points: [
					["Sainte-Chapelle", 48.8554, 2.345],
					["Place Dauphine", 48.8565, 2.3425],
					["Pont Neuf", 48.857, 2.3415],
				],
				source:
					"https://www.paris.fr/pages/restaure-le-pont-neuf-va-bientot-retrouver-son-eclat-d-antan-17434",
			},
			{
				id: 11,
				title: "The tax collector’s riddle",
				clue: "Why does a Paris square bear the name of a distant department?",
				fact: "The Vosges were the first department to pay the tax for 1800. Paris rewarded that prompt payment by naming this square after them.",
				points: [
					["Place de la Bastille", 48.853, 2.369],
					["Hôtel de Sully", 48.8547, 2.364],
					["Place des Vosges", 48.8556, 2.3655],
				],
				source:
					"https://www.parismuseescollections.paris.fr/fr/musee-carnavalet/oeuvres/vue-aerienne-de-paris-la-place-des-vosges-3eme-et-4eme-arrondissements",
			},
		],
	},
	Kyoto: {
		blog: "https://www.insidekyoto.com/kyoto-three-day-itinerary",
		tips: [
			{
				place: "Nishiki Market",
				tip: "Ask for seasonal Kyo-yasai, the vegetables associated with Kyoto.",
				url: "https://www.insidekyoto.com/nishiki-market-downtown-kyoto",
			},
			{
				place: "Nishiki Market",
				tip: "Pair a wagashi sweet with tea at a stall with seats.",
				url: "https://www.insidekyoto.com/nishiki-market-downtown-kyoto",
			},
		],
		trails: [
			{
				id: 12,
				title: "The singing floor",
				clue: "What makes the palace corridor sound like a bird?",
				fact: "The castle explains that clamps rub against nails as people walk. The famous “nightingale” sound was never designed as a burglar alarm. Hearing it requires palace entry.",
				points: [
					["Shinsen-en Garden", 35.011, 135.748],
					["Nijō Castle East Gate", 35.014, 135.751],
					["Ninomaru Palace", 35.0149, 135.7494],
				],
				source:
					"https://nijo-jocastle.city.kyoto.lg.jp/introduction/highlights/ninomaru/?lang=en",
			},
			{
				id: 21,
				title: "The wells beneath the stalls",
				clue: "How did fishmongers keep the catch cold before refrigerators?",
				fact: "Nishiki’s traders once used wells as refrigerators. The quality of the groundwater helped a fish market flourish so far from the sea.",
				points: [
					["Shinkyogoku Shopping Street", 35.005, 135.767],
					["Nishiki Tenmangu Shrine", 35.005, 135.7675],
					["Nishiki Market", 35.005, 135.7648],
				],
				source: "https://www.kyoto-nishiki.or.jp/en/about/",
			},
			{
				id: 22,
				title: "The eastern dragon",
				clue: "Find the shrine at the eastern end of Shijō.",
				fact: "A legend told at Yasaka Shrine places a blue dragon in a pond beneath the main hall. The dragon is said to guard the east of Kyoto.",
				points: [
					["Chion-in Sanmon Gate", 35.0055, 135.7817],
					["Maruyama Park", 35.0036, 135.7808],
					["Yasaka Shrine", 35.0037, 135.7785],
				],
				source: "https://www.yasaka-jinja.or.jp/about/architecture/",
			},
		],
	},
	Budapest: {
		blog: "https://www.viajeroscallejeros.com/budapest-en-3-dias/",
		tips: [
			{
				place: "Lehel Csarnok",
				tip: "Try a lángos at the market nicknamed the traders’ ship.",
				url: "https://welovebudapest.com/hely/lehel-csarnok/",
			},
			{
				place: "Lehel Csarnok",
				tip: "Find the growers in the lower central section for fresh herbs.",
				url: "https://welovebudapest.com/hely/lehel-csarnok/",
			},
		],
		trails: [
			{
				id: 23,
				title: "The lions’ secret",
				clue: "Can you see a tongue from the pavement?",
				fact: "A local legend accuses sculptor János Marschalkó of forgetting the lions’ tongues. They are there. The trick is the angle from which people usually see them.",
				points: [
					["Gresham Palace", 47.4994, 19.048],
					["Széchenyi István tér", 47.4993, 19.047],
					["Széchenyi lánchíd", 47.4989, 19.0437],
				],
				source: "https://www.budapestinfo.hu/en/chain-bridge",
			},
			{
				id: 25,
				title: "Sphinx patrol",
				clue: "Which creatures stand guard on Andrássy Avenue?",
				fact: "Two sphinxes guard the Opera façade. Their shapes also inspired the design of the café counter inside the building.",
				points: [
					["Szent István Bazilika", 47.5008, 19.0539],
					["Bajcsy-Zsilinszky út metro station", 47.4998, 19.0555],
					["Magyar Állami Operaház", 47.5027, 19.0583],
				],
				source:
					"https://welovebudapest.com/en/article/2015/10/21/dramatic-improvement-a-new-cafe-and-bar-opens-at-the-opera-house",
			},
			{
				id: 33,
				title: "Seven sentinels",
				clue: "Count the pointed towers above the Danube.",
				fact: "The seven towers of Fisherman’s Bastion represent the seven Magyar chieftains who led their tribes into the Carpathian Basin.",
				points: [
					["Bécsi kapu tér", 47.5051, 19.0306],
					["Mátyás-templom", 47.5018, 19.034],
					["Halászbástya", 47.502, 19.0348],
				],
				source: "https://fishermansbastion.com/history",
			},
		],
	},
};
