export const steps = [
	{
		label: "City",
		question: "Where are we going?",
		hint: "Search by name or pick a city below.",
		art: "compass",
	},
	{
		label: "Interests",
		question: "What would you like to explore?",
		hint: "Choose a theme or combine activities.",
		art: "compass",
	},
	{
		label: "Time",
		question: "How much time do you have?",
		hint: "Choose when to start and how long to explore each day.",
		art: "watch",
	},
	{
		label: "Budget",
		question: "How much would you like to spend?",
		hint: "Set a group budget or leave it blank for no limit.",
		art: "coins",
	},
] as const;
