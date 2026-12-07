"use client";

import { Button } from "@animate-ui/react/primitives/buttons/button";
import { ArrowDown, ArrowRight, BookOpen, Calculator, ClipboardList } from "lucide-react";
import { motion, MotionConfig } from "motion/react";
import Link from "next/link";

const easeOut = [0.16, 1, 0.3, 1] as const;

const revealContainer = {
	hidden: { opacity: 0 },
	visible: {
		opacity: 1,
		transition: {
			delayChildren: 0.08,
			staggerChildren: 0.1,
		},
	},
};

const revealItem = {
	hidden: { opacity: 0, y: 18 },
	visible: {
		opacity: 1,
		y: 0,
		transition: { duration: 0.55, ease: easeOut },
	},
};

const tools = [
	{
		href: "/peanut-vocab",
		icon: BookOpen,
		title: "花生词汇",
		label: "首个内容",
		description: "公考高频成语与词汇，按顺序积累，随时继续。",
		stat: "807",
		unit: "条词汇内容",
	},
	{
		href: "/data-analysis",
		icon: Calculator,
		title: "资料分析",
		label: "速查手册",
		description: "资料分析考点、公式与速记，一页刷完。",
		stat: "44",
		unit: "个知识点",
	},
	{
		href: "/sea-sea-brush",
		icon: ClipboardList,
		title: "海海刷",
		label: "行测刷题",
		description: "按科目选套卷，整卷作答，交卷后查看解析。",
		stat: "套卷",
		unit: "整卷练习",
	},
];

export default function Home() {
	return (
		<MotionConfig reducedMotion="user">
			<main className="bg-background text-foreground min-h-screen">
				<motion.section
					variants={revealContainer}
					initial="hidden"
					animate="visible"
					className="relative flex min-h-[calc(100svh-4rem)] items-center justify-center px-5 py-16 text-center sm:px-8"
				>
					<div className="flex max-w-2xl flex-col items-center">
						<motion.h1 variants={revealItem} className="text-foreground text-6xl leading-none font-semibold text-balance sm:text-8xl">
							ASCEND
						</motion.h1>

						<motion.p variants={revealItem} className="text-foreground mt-6 text-xl font-medium sm:text-2xl">
							诸君，上岸吧。
						</motion.p>

						<motion.p variants={revealItem} className="text-muted-foreground mt-5 max-w-xl text-sm leading-7 text-pretty sm:text-base">
							把需要长期积累的公考知识，整理成随时可以开始、随时能够继续的内容。
						</motion.p>

						<motion.div variants={revealItem} className="mt-9 flex h-7 items-end gap-1.5" aria-hidden="true">
							<motion.span
								initial={{ opacity: 0, scaleY: 0 }}
								animate={{ opacity: 0.25, scaleY: 1 }}
								transition={{ delay: 0.45, duration: 0.35, ease: easeOut }}
								className="bg-foreground h-1 w-2 origin-bottom rounded-sm"
							/>
							<motion.span
								initial={{ opacity: 0, scaleY: 0 }}
								animate={{ opacity: 0.4, scaleY: 1 }}
								transition={{ delay: 0.5, duration: 0.35, ease: easeOut }}
								className="bg-foreground h-2 w-2 origin-bottom rounded-sm"
							/>
							<motion.span
								initial={{ opacity: 0, scaleY: 0 }}
								animate={{ opacity: 0.55, scaleY: 1 }}
								transition={{ delay: 0.55, duration: 0.35, ease: easeOut }}
								className="bg-foreground h-3 w-2 origin-bottom rounded-sm"
							/>
							<motion.span
								initial={{ opacity: 0, scaleY: 0 }}
								animate={{ opacity: 0.7, scaleY: 1 }}
								transition={{ delay: 0.6, duration: 0.35, ease: easeOut }}
								className="bg-foreground h-4 w-2 origin-bottom rounded-sm"
							/>
							<motion.span
								initial={{ opacity: 0, scaleY: 0 }}
								animate={{ opacity: 0.85, scaleY: 1 }}
								transition={{ delay: 0.65, duration: 0.35, ease: easeOut }}
								className="bg-foreground h-5 w-2 origin-bottom rounded-sm"
							/>
							<motion.span
								initial={{ opacity: 0, scaleY: 0 }}
								animate={{ opacity: 1, scaleY: 1 }}
								transition={{ delay: 0.7, duration: 0.35, ease: easeOut }}
								className="bg-foreground h-6 w-2 origin-bottom rounded-sm"
							/>
						</motion.div>
					</div>

					<motion.div variants={revealItem} className="absolute bottom-5">
						<Button
							asChild
							className="hover:bg-accent focus-visible:ring-ring/50 dark:hover:bg-accent/50 inline-grid size-9 place-items-center rounded-md transition-colors outline-none focus-visible:ring-[3px]"
						>
							<a href="#tools" aria-label="查看全部内容" title="查看全部内容">
								<ArrowDown className="size-4" aria-hidden="true" />
							</a>
						</Button>
					</motion.div>
				</motion.section>

				<motion.section
					id="tools"
					variants={revealContainer}
					initial="hidden"
					whileInView="visible"
					viewport={{ once: true, amount: 0.35 }}
					className="border-border bg-muted/45 flex min-h-screen items-center border-t"
				>
					<div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
						<motion.h2 variants={revealItem} className="text-3xl font-semibold sm:text-4xl">
							从这里开始
						</motion.h2>

						<div className="mt-8 space-y-3">
							{tools.map(({ href, icon: Icon, title, label, description, stat, unit }) => (
								<motion.article key={href} variants={revealItem}>
									<Link
										href={href}
										className="border-border hover:bg-background/60 focus-visible:ring-ring grid gap-4 border border-dashed p-4 transition-colors outline-none focus-visible:ring-2 sm:p-5 md:grid-cols-[minmax(0,1fr)_11rem] md:items-center md:gap-8"
									>
										<div className="flex min-w-0 items-start gap-3 sm:gap-4">
											<Icon className="text-muted-foreground mt-1 size-5 shrink-0" aria-hidden="true" />
											<div>
												<div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
													<h3 className="text-xl font-semibold">{title}</h3>
													<span className="text-muted-foreground text-xs">{label}</span>
												</div>
												<p className="text-muted-foreground mt-1.5 text-sm leading-6">{description}</p>
											</div>
										</div>

										<div className="border-border flex items-center justify-between gap-4 border-t border-dashed pt-3 md:border-t-0 md:border-l md:pt-0 md:pl-5">
											<div className="flex flex-wrap items-baseline gap-x-2 md:block">
												<p className="font-mono text-xl leading-tight font-semibold tabular-nums md:text-2xl">{stat}</p>
												<p className="text-muted-foreground text-xs md:mt-1">{unit}</p>
											</div>
											<ArrowRight className="text-muted-foreground size-4 shrink-0" aria-hidden="true" />
										</div>
									</Link>
								</motion.article>
							))}
						</div>

						<motion.p variants={revealItem} className="text-muted-foreground mt-6 text-sm">
							更多内容会直接出现在这里。
						</motion.p>
					</div>
				</motion.section>
			</main>
		</MotionConfig>
	);
}
