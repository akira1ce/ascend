import { isOptionKey, optionKeys, type Paper } from "./types";

type PaperEntry = Pick<Paper, "id" | "title" | "referenceMinutes"> & {
	slug: string;
	questionCount: number;
	load: () => Promise<{ default: unknown }>;
};

export const subjects: { slug: string; title: string; papers: PaperEntry[] }[] = [
	{
		slug: "data-analysis",
		title: "资料分析",
		papers: [
			{
				slug: "01",
				id: "sea-sea-brush-01",
				title: "海海刷 · 资料考点刷题 1",
				questionCount: 35,
				referenceMinutes: 50,
				load: () => import("./papers/data-analysis/01.json"),
			},
		],
	},
];

export function getPaperEntry(subjectSlug: string, paperSlug: string) {
	const subject = subjects.find(({ slug }) => slug === subjectSlug);
	const entry = subject?.papers.find(({ slug }) => slug === paperSlug);
	return subject && entry ? { subject, entry } : undefined;
}

export async function loadPaper(entry: PaperEntry): Promise<Paper> {
	const paper = (await entry.load()).default as Paper;
	if (
		paper.id !== entry.id ||
		paper.title !== entry.title ||
		paper.referenceMinutes !== entry.referenceMinutes ||
		paper.questions.length !== entry.questionCount
	) {
		throw new Error(`海海刷：${entry.id} 目录与卷数据不一致`);
	}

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

	return paper;
}
