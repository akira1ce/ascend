"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { type Choices, type ContentBlock, isChoices, type OptionKey, optionKeys, type Paper } from "./types";

function readChoices(raw: string | null, questions: { number: number }[]): Choices | undefined {
	if (!raw) return;
	try {
		const saved: unknown = JSON.parse(raw);
		if (saved && typeof saved === "object" && "choices" in saved && isChoices(saved.choices, questions)) return saved.choices;
	} catch {
		return;
	}
}

function Content({ blocks, zoom = false }: { blocks: ContentBlock[]; zoom?: boolean }) {
	return blocks.map((block, index) => {
		if (block.type === "text") {
			return (
				<span key={index} className="block whitespace-pre-line">
					{block.text}
				</span>
			);
		}

		const image = (
			<img
				src={block.src}
				alt={block.alt}
				width={block.width}
				height={block.height}
				loading="lazy"
				decoding="async"
				className="border-border h-auto max-w-full rounded border bg-white"
			/>
		);
		return zoom ? (
			<a
				key={index}
				href={block.src}
				target="_blank"
				rel="noreferrer"
				className="group focus-visible:ring-ring block w-fit max-w-full rounded focus-visible:ring-2"
			>
				{image}
				<span className="text-muted-foreground mt-1 block text-xs group-hover:underline">打开原图（新标签页）</span>
			</a>
		) : (
			<Fragment key={index}>{image}</Fragment>
		);
	});
}

export function PracticeSession({ paperId, questions }: { paperId: string; questions: Paper["questions"] }) {
	const storageKey = `ascend:practice:${paperId}`;
	const [choices, setChoices] = useState<Choices>({});
	const [submitted, setSubmitted] = useState(false);
	const [storageFailed, setStorageFailed] = useState(false);
	const resultHeading = useRef<HTMLHeadingElement>(null);
	const answered = Object.keys(choices).length;
	const remaining = questions.length - answered;
	const score = submitted ? questions.filter(({ number, answer }) => choices[number] === answer.correctOption).length : 0;

	useEffect(() => {
		try {
			const saved = readChoices(localStorage.getItem(storageKey), questions);
			if (saved) setChoices(saved);
		} catch {
			setStorageFailed(true);
		}
	}, [questions, storageKey]);

	useEffect(() => {
		if (submitted) resultHeading.current?.focus();
	}, [submitted]);

	function saveChoices(update?: { number: number; option: OptionKey }) {
		let next: Choices = update ? { ...choices, [update.number]: update.option } : {};
		try {
			if (update && !storageFailed) {
				const saved = readChoices(localStorage.getItem(storageKey), questions);
				if (saved) next = { ...saved, [update.number]: update.option };
			}
			localStorage.setItem(storageKey, JSON.stringify({ choices: next }));
			setStorageFailed(false);
		} catch {
			setStorageFailed(true);
		}
		setChoices(next);
	}

	function submit() {
		if (!remaining || window.confirm(`还有 ${remaining} 题未作答，确定交卷？`)) setSubmitted(true);
	}

	return (
		<>
			{storageFailed && (
				<p role="status" className="mb-4 text-sm text-amber-800 dark:text-amber-300">
					无法保存进度，关闭页面后可能无法续做。
				</p>
			)}
			{submitted && (
				<section className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-md border border-amber-700/25 bg-amber-50 p-4 dark:bg-amber-950/35">
					<div>
						<h2 ref={resultHeading} tabIndex={-1} className="scroll-mt-24 text-lg font-semibold">
							答对 {score} / {questions.length} 题
						</h2>
						<p className="text-muted-foreground mt-1 text-sm">
							答错 {answered - score} 题 · 未答 {remaining} 题
						</p>
					</div>
					<Button
						variant="outline"
						onClick={() => {
							saveChoices();
							setSubmitted(false);
							document.getElementById(`question-${questions[0].number}`)?.focus();
						}}
					>
						重做本卷
					</Button>
				</section>
			)}
			<div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_15rem]">
				<aside
					id="question-map"
					className="border-border bg-card scroll-mt-24 rounded-lg border p-4 lg:sticky lg:top-20 lg:order-last"
					aria-labelledby="question-map-title"
				>
					<div className="flex items-baseline justify-between gap-2">
						<h2 id="question-map-title" className="text-sm font-semibold">
							题号导航
						</h2>
						<p aria-live="polite" className="text-muted-foreground text-xs tabular-nums">
							已答 {answered} / {questions.length}
						</p>
					</div>
					<progress value={answered} max={questions.length} aria-label="作答进度" className="mt-2 block h-1 w-full accent-amber-700" />
					<div className="mt-4 grid grid-cols-7 gap-1.5 lg:grid-cols-5">
						{questions.map(({ number, answer }) => {
							const selected = choices[number];
							const correct = selected === answer.correctOption;
							const status = !selected ? "未作答" : !submitted ? "已作答" : correct ? "答对" : "答错";
							return (
								<Button
									key={number}
									asChild
									size="icon"
									variant="outline"
									className={cn(
										"w-full font-mono text-xs tabular-nums",
										selected && !submitted && "bg-amber-100 dark:bg-amber-950/60",
										submitted && correct && "bg-emerald-100 dark:bg-emerald-950/60",
										submitted && selected && !correct && "bg-red-100 dark:bg-red-950/60"
									)}
								>
									<a href={`#question-${number}`} aria-label={`第 ${number} 题，${status}`}>
										{number}
									</a>
								</Button>
							);
						})}
					</div>
					{!submitted && (
						<Button onClick={submit} className="mt-4 w-full">
							交卷
						</Button>
					)}
				</aside>
				<div className="min-w-0 space-y-6">
					{questions.map((question) => {
						const id = `question-${question.number}`;
						const choice = choices[question.number];
						const answer = submitted ? question.answer : undefined;
						return (
							<section
								key={question.number}
								id={id}
								tabIndex={-1}
								aria-labelledby={`${id}-title`}
								className="border-border bg-card min-w-0 scroll-mt-24 rounded-lg border"
							>
								<h2
									id={`${id}-title`}
									className="border-border border-b px-4 py-3 font-mono text-sm font-semibold text-amber-800 tabular-nums sm:px-6 dark:text-amber-300"
								>
									第 {question.number} 题
								</h2>
								<div className="space-y-6 px-4 py-5 sm:px-6 sm:py-7">
									{question.material?.length ? (
										<section aria-label="材料" className="bg-muted/45 space-y-3 rounded-md p-3 text-sm leading-7 sm:p-4 sm:text-base">
											<Content blocks={question.material} zoom />
										</section>
									) : null}
									<div className="space-y-3 text-base leading-7 font-semibold sm:text-lg">
										<Content blocks={question.prompt} zoom />
									</div>
									<fieldset disabled={submitted} className="grid gap-2.5">
										<legend className="sr-only">第 {question.number} 题，选择一个答案</legend>
										{optionKeys.map((option) => (
											<label
												key={option}
												className={cn(
													"border-border flex min-h-12 items-start gap-3 rounded-md border px-3 py-3 text-sm leading-6 sm:text-base",
													!submitted && "hover:bg-muted/55 cursor-pointer",
													choice === option && !answer && "border-amber-600 bg-amber-50 dark:bg-amber-950/35",
													answer?.correctOption === option && "border-emerald-700/65 bg-emerald-50 dark:bg-emerald-950/35",
													answer && choice === option && choice !== answer.correctOption && "border-red-700/65 bg-red-50 dark:bg-red-950/35"
												)}
											>
												<input
													type="radio"
													name={id}
													checked={choice === option}
													onChange={() => saveChoices({ number: question.number, option })}
													className="mt-1 size-4 shrink-0 accent-amber-700"
												/>
												<span className="font-mono font-semibold">{option}</span>
												<span className="min-w-0 space-y-2">
													<Content blocks={question.options[option]} />
												</span>
											</label>
										))}
									</fieldset>
									{answer && (
										<section aria-label="答案解析" className="border-border space-y-3 border-t pt-4 text-sm leading-7 sm:text-base">
											<h3 className="font-semibold">
												正确答案：{answer.correctOption}
												<span className="text-muted-foreground ml-3 font-normal">你的答案：{choice ?? "未作答"}</span>
											</h3>
											<Content blocks={answer.content} zoom />
										</section>
									)}
								</div>
							</section>
						);
					})}
					<div className="flex items-center justify-between gap-3 lg:hidden">
						<Button variant="outline" asChild>
							<a href="#question-map">返回题号导航</a>
						</Button>
						{!submitted && <Button onClick={submit}>交卷</Button>}
					</div>
				</div>
			</div>
		</>
	);
}
