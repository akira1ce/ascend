import type { Paper } from "./types";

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
			{
				slug: "02",
				id: "sea-sea-brush-02",
				title: "海海刷 · 资料考点刷题 2",
				questionCount: 35,
				referenceMinutes: 50,
				load: () => import("./papers/data-analysis/02.json"),
			},
			{
				slug: "03",
				id: "sea-sea-brush-03",
				title: "海海刷 · 资料考点刷题 3",
				questionCount: 35,
				referenceMinutes: 50,
				load: () => import("./papers/data-analysis/03.json"),
			},
			{
				slug: "04",
				id: "sea-sea-brush-04",
				title: "海海刷 · 资料考点刷题 4",
				questionCount: 35,
				referenceMinutes: 50,
				load: () => import("./papers/data-analysis/04.json"),
			},
			{
				slug: "training-01",
				id: "sea-sea-brush-training-01",
				title: "海海刷 · 套题训练 1",
				questionCount: 20,
				referenceMinutes: 30,
				load: () => import("./papers/data-analysis/training-01.json"),
			},
			{
				slug: "training-02",
				id: "sea-sea-brush-training-02",
				title: "海海刷 · 套题训练 2",
				questionCount: 20,
				referenceMinutes: 30,
				load: () => import("./papers/data-analysis/training-02.json"),
			},
			{
				slug: "training-03",
				id: "sea-sea-brush-training-03",
				title: "海海刷 · 套题训练 3",
				questionCount: 20,
				referenceMinutes: 30,
				load: () => import("./papers/data-analysis/training-03.json"),
			},
			{
				slug: "training-04",
				id: "sea-sea-brush-training-04",
				title: "海海刷 · 套题训练 4",
				questionCount: 20,
				referenceMinutes: 30,
				load: () => import("./papers/data-analysis/training-04.json"),
			},
			{
				slug: "training-05",
				id: "sea-sea-brush-training-05",
				title: "海海刷 · 套题训练 5",
				questionCount: 20,
				referenceMinutes: 30,
				load: () => import("./papers/data-analysis/training-05.json"),
			},
			{
				slug: "training-06",
				id: "sea-sea-brush-training-06",
				title: "海海刷 · 套题训练 6",
				questionCount: 20,
				referenceMinutes: 30,
				load: () => import("./papers/data-analysis/training-06.json"),
			},
			{
				slug: "training-07",
				id: "sea-sea-brush-training-07",
				title: "海海刷 · 套题训练 7",
				questionCount: 20,
				referenceMinutes: 30,
				load: () => import("./papers/data-analysis/training-07.json"),
			},
			{
				slug: "training-08",
				id: "sea-sea-brush-training-08",
				title: "海海刷 · 套题训练 8",
				questionCount: 20,
				referenceMinutes: 30,
				load: () => import("./papers/data-analysis/training-08.json"),
			},
			{
				slug: "training-09",
				id: "sea-sea-brush-training-09",
				title: "海海刷 · 套题训练 9",
				questionCount: 20,
				referenceMinutes: 30,
				load: () => import("./papers/data-analysis/training-09.json"),
			},
			{
				slug: "training-10",
				id: "sea-sea-brush-training-10",
				title: "海海刷 · 套题训练 10",
				questionCount: 20,
				referenceMinutes: 30,
				load: () => import("./papers/data-analysis/training-10.json"),
			},
			{
				slug: "training-11",
				id: "sea-sea-brush-training-11",
				title: "海海刷 · 套题训练 11",
				questionCount: 20,
				referenceMinutes: 30,
				load: () => import("./papers/data-analysis/training-11.json"),
			},
			{
				slug: "training-12",
				id: "sea-sea-brush-training-12",
				title: "海海刷 · 套题训练 12",
				questionCount: 20,
				referenceMinutes: 30,
				load: () => import("./papers/data-analysis/training-12.json"),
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
	return (await entry.load()).default as Paper;
}
