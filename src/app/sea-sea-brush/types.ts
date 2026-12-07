export const optionKeys = ["A", "B", "C", "D"] as const;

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

export type Choices = Partial<Record<number, OptionKey>>;

export function isOptionKey(value: unknown): value is OptionKey {
	return optionKeys.some((option) => option === value);
}

export function isChoices(value: unknown, questions: { number: number }[]): value is Choices {
	return (
		typeof value === "object" &&
		value !== null &&
		[Object.prototype, null].includes(Object.getPrototypeOf(value)) &&
		Object.entries(value).every(([key, option]) => isOptionKey(option) && questions.some((question) => String(question.number) === key))
	);
}
