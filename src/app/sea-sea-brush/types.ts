import type { optionKeys } from "./constant";

export type OptionKey = (typeof optionKeys)[number];
export type ContentBlock = { type: "text"; text: string } | { type: "image"; src: string; alt: string; width: number; height: number };
export type Answer = { correctOption: OptionKey; content: ContentBlock[] };

export type Question = {
	number: number;
	sourcePages: number[];
	prompt: ContentBlock[];
	options: Record<OptionKey, ContentBlock[]>;
	answer: Answer;
};

export type QuestionGroup = {
	material?: ContentBlock[];
	sourcePages?: number[];
	questions: Question[];
};

export type Paper = {
	id: string;
	title: string;
	referenceMinutes?: number;
	groups: QuestionGroup[];
};

export type PaperEntry = Pick<Paper, "id" | "title" | "referenceMinutes"> & {
	slug: string;
	questionCount: number;
	load: () => Promise<{ default: unknown }>;
};

export type Choices = Partial<Record<number, OptionKey>>;

export type AttemptItem = {
	number: number;
	marked: boolean;
	choice?: OptionKey;
	isCorrect?: boolean;
};

export type PracticeAttempt = { items: AttemptItem[]; submitted: boolean };
