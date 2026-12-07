"use server";

import { getPaper } from "./data";
import { isChoices } from "./types";

export async function gradePaper(id: string, choices: unknown) {
	const paper = getPaper(id);
	if (!paper || !isChoices(choices, paper.questions)) return null;

	return {
		score: paper.questions.filter(({ number, answer }) => choices[number] === answer.correctOption).length,
		answers: Object.fromEntries(paper.questions.map(({ number, answer }) => [number, answer])),
	};
}
