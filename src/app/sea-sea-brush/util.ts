import { parseStoredObject, parseStoredValue } from "@/lib/utils";
import { optionKeys, subjects } from "./constant";
import type { AttemptItem, Choices, OptionKey, Paper, PaperEntry, PracticeAttempt } from "./types";

export function getPaperEntry(subjectSlug: string, paperSlug: string) {
	const subject = subjects.find(({ slug }) => slug === subjectSlug);
	const entry = subject?.papers.find(({ slug }) => slug === paperSlug);
	return subject && entry ? { subject, entry } : undefined;
}

export async function loadPaper(entry: PaperEntry): Promise<Paper> {
	return (await entry.load()).default as Paper;
}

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

export function deserializeAttempt(raw: string, questions: { number: number }[]): PracticeAttempt {
	const saved = parseStoredObject(raw);
	const items = Array.isArray(saved.items) ? saved.items : undefined;
	const choices = !items && isChoices(saved.choices, questions) ? saved.choices : {};
	const marks = !items && Array.isArray(saved.marked) ? saved.marked : [];
	return {
		items: questions.flatMap((question): AttemptItem[] => {
			const item = items?.find((item) => item?.number === question.number);
			const selected = items ? item?.choice : choices[question.number];
			const choice = isOptionKey(selected) ? selected : undefined;
			const marked = items ? item?.marked === true : marks.includes(question.number);
			return choice || marked ? [{ number: question.number, choice, marked }] : [];
		}),
		submitted: saved.submitted === true,
	};
}

export function deserializeElapsedSeconds(raw: string) {
	const seconds = parseStoredValue(raw);
	return typeof seconds === "number" && Number.isSafeInteger(seconds) && seconds >= 0 ? seconds : 0;
}
