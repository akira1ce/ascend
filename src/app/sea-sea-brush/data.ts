import dataAnalysis01 from "./papers/data-analysis/01.json";
import { isOptionKey, optionKeys, type Paper } from "./types";

export const subjects = [
	{
		slug: "data-analysis",
		title: "资料分析",
		papers: [{ slug: "01", paper: dataAnalysis01 as Paper }],
	},
];

const papers = subjects.flatMap((subject) => subject.papers.map(({ paper }) => paper));
const papersById = new Map(papers.map((paper) => [paper.id, paper]));

if (papersById.size !== papers.length) throw new Error("海海刷：卷号重复");

const paths = subjects.flatMap((subject) => subject.papers.map(({ slug }) => `${subject.slug}/${slug}`));
if (new Set(paths).size !== paths.length || new Set(subjects.map(({ slug }) => slug)).size !== subjects.length) {
	throw new Error("海海刷：科目或套卷路径重复");
}

for (const paper of papers) {
	const numbers = new Set<number>();
	if (!paper.questions.length) throw new Error(`海海刷：${paper.id} 没有题目`);

	for (const question of paper.questions) {
		const { number, prompt, options, answer, sourcePages } = question;
		if (
			!Number.isInteger(number) ||
			number < 1 ||
			numbers.has(number) ||
			!sourcePages.length ||
			sourcePages.some((page) => !Number.isInteger(page) || page < 1) ||
			!prompt.length ||
			Object.keys(options).length !== optionKeys.length ||
			optionKeys.some((option) => !options[option]?.length) ||
			!isOptionKey(answer.correctOption)
		) {
			throw new Error(`海海刷：${paper.id} 第 ${number} 题的数据不完整`);
		}
		numbers.add(number);
	}
}

export function getPaper(id: string) {
	return papersById.get(id);
}

export function getPaperBySlug(subjectSlug: string, paperSlug: string) {
	const subject = subjects.find(({ slug }) => slug === subjectSlug);
	const entry = subject?.papers.find(({ slug }) => slug === paperSlug);
	return subject && entry ? { subject, paper: entry.paper } : undefined;
}
