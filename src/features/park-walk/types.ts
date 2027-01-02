import type { Adventure } from "../../domain/park-walk/adventure.ts";
import type { Brief } from "../../domain/park-walk/brief.ts";
import type { Plan } from "../../domain/park-walk/plan.ts";
import type { Session } from "../../shared/api.ts";

export type SetupProps = {
	session: Session | null;
	launch: (brief: Brief, plan: Plan, session?: Session) => void;
	initial?: Brief;
	space: string;
	invite: string;
};

export type BriefFields = {
	brief: Brief;
	update: (patch: Partial<Brief>) => void;
};

export type JourneyProps = {
	journal: () => void;
	a: Adventure;
	save: (adventure: Adventure) => void;
	edit: () => void;
	preview: Adventure | null;
	propose: (preview: Adventure | null) => void;
};
