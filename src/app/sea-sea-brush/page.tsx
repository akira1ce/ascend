import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { subjects } from "./util";

export const metadata: Metadata = {
	title: "海海刷 · ASCEND",
	description: "海海刷套卷练习，按科目选卷，交卷后查看解析。",
};

export default function SeaSeaBrushPage() {
	return (
		<main className="mx-auto min-h-screen w-full max-w-6xl px-5 pt-8 pb-24 sm:px-8 sm:pt-10">
			<Link
				href="/#tools"
				className="text-muted-foreground hover:text-foreground focus-visible:ring-ring inline-flex min-h-11 items-center gap-2 pr-2 text-sm transition-colors outline-none focus-visible:ring-2"
			>
				<ArrowLeft className="size-4" aria-hidden="true" />
				全部内容
			</Link>
			<header className="mt-6 mb-9 sm:mb-12">
				<p className="text-muted-foreground text-xs tracking-wider">行测 / 套卷练习</p>
				<h1 className="mt-2.5 text-4xl font-semibold tracking-tight sm:text-5xl">海海刷</h1>
				<p className="text-muted-foreground mt-3 text-sm leading-6 sm:text-base">按科目选卷，整卷作答，交卷后查看解析。</p>
			</header>
			<div className="space-y-10">
				{subjects
					.filter(({ papers }) => papers.length)
					.map((subject) => (
						<section key={subject.slug} id={subject.slug} aria-labelledby={`${subject.slug}-title`} className="scroll-mt-24">
							<header className="flex items-baseline justify-between gap-4 pb-3">
								<h2 id={`${subject.slug}-title`} className="text-xl font-semibold">
									{subject.title}
								</h2>
								<span className="text-muted-foreground shrink-0 font-mono text-xs tabular-nums">共 {subject.papers.length} 套</span>
							</header>
							<ul className="border-border divide-border divide-y divide-dashed border-y border-dashed">
								{subject.papers.map(({ id, slug, title, questionCount, referenceMinutes }) => (
									<li key={id}>
										<Link
											href={`/sea-sea-brush/${subject.slug}/${slug}`}
											className="hover:bg-muted/50 focus-visible:ring-ring grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-3 px-2 py-4 transition-colors outline-none focus-visible:ring-2 sm:grid-cols-[3rem_minmax(0,1fr)_auto] sm:gap-5 sm:px-3"
										>
											<span className="text-muted-foreground font-mono text-sm tabular-nums">
												<span className="sr-only">套卷 </span>
												{slug}
											</span>
											<div className="grid min-w-0 gap-1 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-5">
												<h3 className="text-base font-semibold">{title}</h3>
												<p className="text-muted-foreground text-xs tabular-nums">
													{questionCount} 题{referenceMinutes ? ` · 参考 ${referenceMinutes} 分钟` : ""}
												</p>
											</div>
											<ArrowRight className="text-muted-foreground size-4" aria-hidden="true" />
										</Link>
									</li>
								))}
							</ul>
						</section>
					))}
			</div>
		</main>
	);
}
