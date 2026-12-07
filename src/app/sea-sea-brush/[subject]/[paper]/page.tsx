import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PracticeSession } from "../../components/practice-session";
import { subjects } from "../../constant";
import { getPaperEntry, loadPaper } from "../../util";

export function generateStaticParams() {
	return subjects.flatMap((subject) => subject.papers.map(({ slug }) => ({ subject: subject.slug, paper: slug })));
}

export async function generateMetadata({ params }: PageProps<"/sea-sea-brush/[subject]/[paper]">) {
	const { subject, paper } = await params;
	const match = getPaperEntry(subject, paper);
	return match ? { title: `${match.entry.title} · ASCEND` } : {};
}

export default async function SeaSeaBrushPaperPage({ params }: PageProps<"/sea-sea-brush/[subject]/[paper]">) {
	const { subject: subjectSlug, paper: paperSlug } = await params;
	const match = getPaperEntry(subjectSlug, paperSlug);
	if (!match) notFound();
	const { subject, entry } = match;
	const paper = await loadPaper(entry);
	const questionCount = paper.groups.reduce((count, group) => count + group.questions.length, 0);

	return (
		<main className="mx-auto min-h-screen w-full max-w-6xl px-5 pt-6 pb-20 sm:px-8 sm:pt-9">
			<nav aria-label="套卷路径" className="text-muted-foreground flex min-h-11 flex-wrap items-center gap-x-2 text-sm">
				<Link href="/sea-sea-brush" className="hover:text-foreground inline-flex min-h-11 items-center gap-2">
					<ArrowLeft className="size-4" aria-hidden="true" />
					海海刷
				</Link>
				<span aria-hidden="true">/</span>
				<Link href={`/sea-sea-brush#${subject.slug}`} className="hover:text-foreground inline-flex min-h-11 items-center">
					{subject.title}
				</Link>
				<span aria-hidden="true">/</span>
				<span aria-current="page">套卷 {Number(paperSlug)}</span>
			</nav>
			<header className="mt-4 mb-6 sm:mb-9">
				<h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{paper.title}</h1>
				<p className="text-muted-foreground mt-2 text-sm">
					{questionCount} 题 · 单选{paper.referenceMinutes ? ` · 参考 ${paper.referenceMinutes} 分钟` : ""}
				</p>
			</header>
			<PracticeSession key={paper.id} paperId={paper.id} groups={paper.groups} />
		</main>
	);
}
