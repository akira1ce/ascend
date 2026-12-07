type Formula = {
	label: string;
	tex: string;
	note?: string;
};

export type KnowledgePoint = {
	id: number;
	title: string;
	recognition: string[];
	formulas: Formula[];
	tips: string[];
};

export type Chapter = {
	id: string;
	title: string;
	description: string;
	points: KnowledgePoint[];
};
