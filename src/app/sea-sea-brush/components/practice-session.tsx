"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { type Choices, isChoices, type OptionKey, type Paper } from "../types";
import { QuestionCard } from "./question-card";
import { QuestionNavigation } from "./question-navigation";

function readChoices(raw: string | null, questions: { number: number }[]): Choices | undefined {
	if (!raw) return;
	try {
		const saved: unknown = JSON.parse(raw);
		if (saved && typeof saved === "object" && "choices" in saved && isChoices(saved.choices, questions)) return saved.choices;
	} catch {
		return;
	}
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
				<QuestionNavigation questions={questions} choices={choices} answered={answered} submitted={submitted} onSubmit={submit} />
				<div className="min-w-0 space-y-6">
					{questions.map((question) => (
						<QuestionCard
							key={question.number}
							question={question}
							choice={choices[question.number]}
							submitted={submitted}
							onSelect={(option) => saveChoices({ number: question.number, option })}
						/>
					))}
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
