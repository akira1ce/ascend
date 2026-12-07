"use client";

import { Fragment, useEffect, useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { gradePaper } from "./actions";
import { type Choices, type ContentBlock, isChoices, type OptionKey, optionKeys, type Question } from "./types";

type Draft = { current: number; choices: Choices };
type Result = NonNullable<Awaited<ReturnType<typeof gradePaper>>>;

function readDraft(raw: string | null, questions: { number: number }[]): Draft | undefined {
	if (!raw) return;
	try {
		const saved: unknown = JSON.parse(raw);
		if (!saved || typeof saved !== "object" || !("current" in saved) || !("choices" in saved)) return;
		const { current, choices } = saved;
		if (typeof current === "number" && questions.some(({ number }) => number === current) && isChoices(choices, questions)) {
			return { current, choices };
		}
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

		const image = <img src={block.src} alt={block.alt} className="border-border h-auto max-w-full rounded border bg-white" />;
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

export function PracticeSession({ paperId, questions }: { paperId: string; questions: Omit<Question, "sourcePages">[] }) {
	const storageKey = `ascend:practice:${paperId}`;
	const firstNumber = questions[0].number;
	const [draft, setDraft] = useState<Draft>({ current: firstNumber, choices: {} });
	const [result, setResult] = useState<Result | null>(null);
	const [error, setError] = useState("");
	const [storageFailed, setStorageFailed] = useState(false);
	const [pending, startTransition] = useTransition();
	const questionHeading = useRef<HTMLHeadingElement>(null);
	const resultHeading = useRef<HTMLHeadingElement>(null);
	const focusQuestion = useRef(false);

	useEffect(() => {
		try {
			const saved = readDraft(localStorage.getItem(storageKey), questions);
			if (saved) setDraft(saved);
		} catch {
			setStorageFailed(true);
		}
	}, [questions, storageKey]);

	useEffect(() => {
		if (!focusQuestion.current) return;
		focusQuestion.current = false;
		questionHeading.current?.focus({ preventScroll: true });
		questionHeading.current?.scrollIntoView({ block: "start" });
	}, [draft.current, result]);

	useEffect(() => {
		if (result) resultHeading.current?.focus();
	}, [result]);

	const index = questions.findIndex(({ number }) => number === draft.current);
	const question = questions[index];
	const choice = draft.choices[question.number];
	const answer = result?.answers[question.number];
	const answered = Object.keys(draft.choices).length;
	const remaining = questions.length - answered;

	function saveDraft(current: number, update?: OptionKey | "reset") {
		let choices = update === "reset" ? {} : draft.choices;
		try {
			if (update !== "reset" && !storageFailed) choices = readDraft(localStorage.getItem(storageKey), questions)?.choices ?? choices;
			localStorage.setItem(
				storageKey,
				JSON.stringify({ current, choices: update && update !== "reset" ? { ...choices, [current]: update } : choices })
			);
			setStorageFailed(false);
		} catch {
			setStorageFailed(true);
		}
		setDraft({ current, choices: update && update !== "reset" ? { ...choices, [current]: update } : choices });
	}

	function goTo(number: number) {
		if (number === draft.current) return;
		focusQuestion.current = true;
		if (result) setDraft({ ...draft, current: number });
		else saveDraft(number);
	}

	function submit() {
		if (remaining && !window.confirm(`还有 ${remaining} 题未作答，确定交卷？`)) return;
		setError("");
		startTransition(async () => {
			try {
				const graded = await gradePaper(paperId, draft.choices);
				if (!graded) throw new Error("Invalid submission");
				setResult(graded);
			} catch {
				setError("交卷失败。你的作答仍在，可以重试。");
			}
		});
	}

	return (
		<>
			{result && (
				<section className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-md border border-amber-700/25 bg-amber-50 p-4 dark:bg-amber-950/35">
					<div>
						<h2 ref={resultHeading} tabIndex={-1} className="scroll-mt-24 text-lg font-semibold">
							答对 {result.score} / {questions.length} 题
						</h2>
						<p className="text-muted-foreground mt-1 text-sm">
							答错 {answered - result.score} 题 · 未答 {remaining} 题
						</p>
					</div>
					<Button
						variant="outline"
						onClick={() => {
							focusQuestion.current = true;
							setResult(null);
							saveDraft(firstNumber, "reset");
						}}
					>
						重做本卷
					</Button>
				</section>
			)}
			<div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_15rem]">
				<section className="border-border bg-card min-w-0 rounded-lg border">
					<div className="border-border flex items-center justify-between gap-4 border-b px-4 py-3 sm:px-6">
						<h2
							ref={questionHeading}
							tabIndex={-1}
							className="scroll-mt-24 font-mono text-sm font-semibold text-amber-800 tabular-nums dark:text-amber-300"
						>
							第 {question.number} 题
						</h2>
						<a href="#question-map" className="text-muted-foreground text-sm underline underline-offset-4 lg:hidden">
							题号导航
						</a>
					</div>
					<div className="space-y-6 px-4 py-5 sm:px-6 sm:py-7">
						{question.material?.length ? (
							<section aria-label="材料" className="bg-muted/45 space-y-3 rounded-md p-3 text-sm leading-7 sm:p-4 sm:text-base">
								<Content blocks={question.material} zoom />
							</section>
						) : null}
						<div className="space-y-3 text-base leading-7 font-semibold sm:text-lg">
							<Content blocks={question.prompt} zoom />
						</div>
						<fieldset disabled={pending || !!result} className="grid gap-2.5">
							<legend className="sr-only">选择一个答案</legend>
							{optionKeys.map((option) => (
								<label
									key={option}
									className={cn(
										"border-border flex min-h-12 items-start gap-3 rounded-md border px-3 py-3 text-sm leading-6 sm:text-base",
										!result && "hover:bg-muted/55 cursor-pointer",
										choice === option && !answer && "border-amber-600 bg-amber-50 dark:bg-amber-950/35",
										answer?.correctOption === option && "border-emerald-700/65 bg-emerald-50 dark:bg-emerald-950/35",
										answer && choice === option && choice !== answer.correctOption && "border-red-700/65 bg-red-50 dark:bg-red-950/35"
									)}
								>
									<input
										type="radio"
										name="choice"
										checked={choice === option}
										onChange={() => saveDraft(question.number, option)}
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
					<div className="border-border flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3 sm:px-6">
						<div className="flex gap-2">
							<Button variant="outline" disabled={index === 0 || pending} onClick={() => goTo(questions[index - 1].number)}>
								上一题
							</Button>
							<Button
								variant={result ? "default" : "outline"}
								disabled={index === questions.length - 1 || pending}
								onClick={() => goTo(questions[index + 1].number)}
							>
								下一题
							</Button>
						</div>
						{!result && (
							<Button disabled={pending} onClick={submit}>
								{pending ? "交卷中…" : "交卷"}
							</Button>
						)}
						{error && (
							<p role="alert" className="w-full text-sm text-red-700 dark:text-red-300">
								{error}
							</p>
						)}
						{storageFailed && (
							<p role="status" className="w-full text-sm text-amber-800 dark:text-amber-300">
								无法保存进度，关闭页面后可能无法续做。
							</p>
						)}
					</div>
				</section>
				<aside
					id="question-map"
					className="border-border bg-card scroll-mt-24 rounded-lg border p-4 lg:sticky lg:top-20"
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
						{questions.map(({ number }) => {
							const selected = draft.choices[number];
							const correct = result && selected === result.answers[number].correctOption;
							const status = !selected ? "未作答" : !result ? "已作答" : correct ? "答对" : "答错";
							return (
								<Button
									key={number}
									size="icon"
									variant="outline"
									disabled={pending}
									aria-current={draft.current === number ? "step" : undefined}
									aria-label={`第 ${number} 题，${status}`}
									onClick={() => goTo(number)}
									className={cn(
										"w-full font-mono text-xs tabular-nums",
										selected && !result && "bg-amber-100 dark:bg-amber-950/60",
										correct && "bg-emerald-100 dark:bg-emerald-950/60",
										selected && result && !correct && "bg-red-100 dark:bg-red-950/60",
										draft.current === number && "border-foreground"
									)}
								>
									{number}
								</Button>
							);
						})}
					</div>
				</aside>
			</div>
		</>
	);
}
