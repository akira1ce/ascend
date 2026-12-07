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
		<main className="mx-auto min-h-screen w-full max-w-5xl px-5 pt-9 pb-24 sm:px-8 sm:pt-14">
			<Link href="/#tools" className="text-muted-foreground hover:text-foreground inline-flex min-h-11 items-center gap-2 text-sm">
				<ArrowLeft className="size-4" aria-hidden="true" />
				全部内容
			</Link>
			<header className="mt-7 mb-12 sm:mb-16">
				<p className="font-mono text-xs tracking-widest text-amber-800 dark:text-amber-300">行测 / 套卷练习</p>
				<h1 className="mt-3 text-5xl font-semibold tracking-tight sm:text-7xl">海海刷</h1>
				<p className="text-muted-foreground mt-4 text-base leading-7">按原卷顺序练习，交卷后查看答案和解析。</p>
			</header>
			<div className="space-y-10">
				{subjects
					.filter(({ papers }) => papers.length)
					.map((subject) => (
						<section key={subject.slug} id={subject.slug} aria-labelledby={`${subject.slug}-title`} className="scroll-mt-24">
							<div className="border-border flex items-baseline justify-between border-b pb-4">
								<h2 id={`${subject.slug}-title`} className="text-xl font-semibold">
									{subject.title}
								</h2>
								<span className="text-muted-foreground font-mono text-sm tabular-nums">共 {subject.papers.length} 套</span>
							</div>
							<ul>
								{subject.papers.map(({ id, slug, title, questionCount, referenceMinutes }) => (
									<li key={id} className="border-border border-b">
										<Link
											href={`/sea-sea-brush/${subject.slug}/${slug}`}
											className="group hover:bg-muted/50 focus-visible:ring-ring grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 px-2 py-5 outline-none focus-visible:ring-2 sm:gap-7 sm:px-4 sm:py-7"
										>
											<span
												className="border-border border-r pr-4 font-mono text-xl text-amber-800 tabular-nums sm:pr-7 dark:text-amber-300"
												aria-hidden="true"
											>
												{slug}
											</span>
											<div>
												<h3 className="text-lg font-semibold sm:text-xl">{title}</h3>
												<p className="text-muted-foreground mt-1 text-sm">
													{questionCount} 题{referenceMinutes ? ` · 参考 ${referenceMinutes} 分钟` : ""}
												</p>
											</div>
											<ArrowRight
												className="size-5 transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
												aria-hidden="true"
											/>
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
