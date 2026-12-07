"use client";

import { Button } from "@animate-ui/react/primitives/buttons/button";
import { useEffect, useRef, useState } from "react";
import { type Choices, isChoices, type Paper } from "../types";
import { QuestionCard } from "./question-card";
import { QuestionNavigation } from "./question-navigation";

type Draft = { choices: Choices; marked: number[] };

function readDraft(raw: string | null, questions: Paper["questions"]): Draft | undefined {
	if (!raw) return;
	try {
		const saved: unknown = JSON.parse(raw);
		if (!saved || typeof saved !== "object" || !("choices" in saved) || !isChoices(saved.choices, questions)) return;
		const marked = "marked" in saved && Array.isArray(saved.marked) ? saved.marked : [];
		return { choices: saved.choices, marked: questions.filter(({ number }) => marked.includes(number)).map(({ number }) => number) };
	} catch {
		return;
	}
}

export function PracticeSession({ paperId, questions }: { paperId: string; questions: Paper["questions"] }) {
	const storageKey = `ascend:practice:${paperId}`;
	const [draft, setDraft] = useState<Draft>({ choices: {}, marked: [] });
	const { choices, marked } = draft;
	const [submitted, setSubmitted] = useState(false);
	const [storageFailed, setStorageFailed] = useState(false);
	const resultHeading = useRef<HTMLHeadingElement>(null);
	const answered = Object.keys(choices).length;
	const remaining = questions.length - answered;
	const score = submitted ? questions.filter(({ number, answer }) => choices[number] === answer.correctOption).length : 0;

	useEffect(() => {
		try {
			const saved = readDraft(localStorage.getItem(storageKey), questions);
			if (saved) setDraft(saved);
		} catch {
			setStorageFailed(true);
		}
	}, [questions, storageKey]);

	useEffect(() => {
		if (submitted) resultHeading.current?.focus();
	}, [submitted]);

	function saveDraft(update?: (draft: Draft) => Draft) {
		let next = update ? update(draft) : { choices: {}, marked: [] };
		try {
			if (update && !storageFailed) {
				const saved = readDraft(localStorage.getItem(storageKey), questions);
				if (saved) next = update(saved);
			}
			localStorage.setItem(storageKey, JSON.stringify(next));
			setStorageFailed(false);
		} catch {
			setStorageFailed(true);
		}
		setDraft(next);
	}

	function toggleMark(number: number) {
		const shouldMark = !marked.includes(number);
		saveDraft((saved) => ({
			...saved,
			marked: shouldMark ? [...new Set([...saved.marked, number])] : saved.marked.filter((item) => item !== number),
		}));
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
				<section className="border-border bg-card mb-6 flex flex-wrap items-center justify-between gap-4 border border-dashed p-4">
					<div>
						<h2 ref={resultHeading} tabIndex={-1} className="scroll-mt-24 text-lg font-semibold">
							答对 {score} / {questions.length} 题
						</h2>
						<p className="text-muted-foreground mt-1 text-sm">
							答错 {answered - score} 题 · 未答 {remaining} 题
						</p>
					</div>
					<Button
						type="button"
						className="bg-background hover:bg-accent hover:text-accent-foreground focus-visible:ring-ring/50 dark:border-input dark:bg-input/30 dark:hover:bg-input/50 inline-flex h-9 shrink-0 items-center border border-dashed px-4 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-[3px]"
						onClick={() => {
							saveDraft();
							setSubmitted(false);
							document.getElementById(`question-${questions[0].number}`)?.focus();
						}}
					>
						重做本卷
					</Button>
				</section>
			)}
			<div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_15rem]">
				<QuestionNavigation
					questions={questions}
					choices={choices}
					marked={marked}
					answered={answered}
					submitted={submitted}
					onSubmit={submit}
				/>
				<div className="min-w-0 space-y-6">
					{questions.map((question) => (
						<QuestionCard
							key={question.number}
							question={question}
							choice={choices[question.number]}
							marked={marked.includes(question.number)}
							submitted={submitted}
							onSelect={(option) => saveDraft((saved) => ({ ...saved, choices: { ...saved.choices, [question.number]: option } }))}
							onToggleMark={() => toggleMark(question.number)}
						/>
					))}
					<div className="flex items-center justify-between gap-3 lg:hidden">
						<Button
							asChild
							className="bg-background hover:bg-accent hover:text-accent-foreground focus-visible:ring-ring/50 dark:border-input dark:bg-input/30 dark:hover:bg-input/50 inline-flex h-9 shrink-0 items-center border border-dashed px-4 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-[3px]"
						>
							<a href="#question-map">返回答题卡</a>
						</Button>
						{!submitted && (
							<Button
								type="button"
								onClick={submit}
								className="bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:ring-ring/50 h-9 shrink-0 px-4 text-sm font-medium transition-colors outline-none focus-visible:ring-[3px]"
							>
								交卷
							</Button>
						)}
					</div>
				</div>
			</div>
		</>
	);
}
