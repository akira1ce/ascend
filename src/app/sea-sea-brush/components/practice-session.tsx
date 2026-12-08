"use client";

import { Button } from "@animate-ui/react/primitives/buttons/button";
import { useLocalStorageState } from "ahooks";
import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { emptyAttempt } from "../constant";
import type { AttemptItem, PaperAttempt, QuestionGroup } from "../types";
import { deserializeAttempt } from "../util";
import { AnswerSheet } from "./answer-sheet";
import { Content, QuestionCard } from "./question-card";

export function PracticeSession({ paperId, groups }: { paperId: string; groups: QuestionGroup[] }) {
	const storageKey = `ascend:practice:${paperId}`;
	const timerKey = `${storageKey}:timer`;
	const [layout, setLayout] = useState<"single" | "double">("double");
	const twoColumns = layout === "double";

	const [attempt, setAttempt] = useLocalStorageState<PaperAttempt>(storageKey, {
		defaultValue: emptyAttempt,
		getInitialValueInEffect: true,
		deserializer: (raw) => deserializeAttempt(raw, questions),
	});

	const questions = useMemo(() => groups.flatMap((group) => group.questions), [groups]);

	const { items, submitted } = attempt;
	const responses = Object.fromEntries(items.map((item) => [item.number, item] as const));

	const progress: AttemptItem[] = questions.map((question) => {
		const response = responses[question.number];
		const choice = response?.choice;
		return {
			number: question.number,
			marked: response?.marked ?? false,
			choice,
			isCorrect: submitted && choice ? choice === question.answer.correctOption : undefined,
		};
	});
	const remaining = progress.filter((item) => item.choice === undefined).length;

	function updateResponse(number: number, patch: Partial<AttemptItem>) {
		setAttempt((current = emptyAttempt) => {
			const response = current.items.find((item) => item.number === number);
			const next = { ...(response ?? { number, marked: false }), ...patch };
			const items = current.items.filter((item) => item.number !== number);
			if (next.choice || next.marked) items.push(next);
			return { ...current, items };
		});
	}

	function submit() {
		if (!remaining || window.confirm(`还有 ${remaining} 题未作答，确定交卷？`)) {
			setAttempt((current = emptyAttempt) => ({ ...current, submitted: true }));
		}
	}

	function retry() {
		setAttempt(emptyAttempt);
		document.getElementById(`question-${questions[0].number}`)?.focus();
	}

	return (
		<div className="min-w-0 space-y-6">
			<div className="lg:bg-background lg:sticky lg:top-16 lg:z-30 lg:flex lg:h-12 lg:items-center lg:justify-end lg:gap-2">
				<div role="group" aria-label="答题布局" className="hidden gap-2 lg:flex">
					{(["single", "double"] as const).map((mode) => (
						<Button
							key={mode}
							type="button"
							aria-pressed={layout === mode}
							onClick={() => setLayout(mode)}
							className="border-border text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:ring-ring/50 aria-pressed:bg-muted aria-pressed:text-foreground inline-flex h-9 cursor-pointer items-center border border-dashed px-3 text-sm font-medium outline-none focus-visible:ring-[3px]"
						>
							{mode === "single" ? "单列" : "双列"}
						</Button>
					))}
				</div>
				<AnswerSheet items={progress} submitted={submitted} onSubmit={submit} onRetry={retry} timerKey={timerKey} />
			</div>
			<div className="min-w-0 space-y-6">
				{groups.map(({ material, questions: groupQuestions }) => {
					const firstNumber = groupQuestions[0].number;
					const lastNumber = groupQuestions[groupQuestions.length - 1].number;
					return (
						<section
							key={firstNumber}
							aria-label={`第 ${firstNumber}${firstNumber === lastNumber ? "" : `–${lastNumber}`} 题`}
							className={cn(
								"space-y-4 [--material-max-height:30dvh]",
								twoColumns && "lg:grid lg:grid-cols-2 lg:items-start lg:gap-4 lg:space-y-0"
							)}
						>
							{material?.length ? (
								<section
									className={cn(
										"border-border bg-card sticky top-16 z-10 flex max-h-(--material-max-height) min-w-0 flex-col gap-2 border border-dashed p-3 text-sm leading-7 sm:p-4 sm:text-base lg:top-30",
										twoColumns && "lg:max-h-none"
									)}
								>
									<h2 className="font-semibold">材料</h2>
									<div
										className={cn("min-h-0 space-y-3 overflow-y-auto", twoColumns && "lg:overflow-visible")}
										role="region"
										aria-label="材料正文"
										tabIndex={0}
									>
										<Content blocks={material} zoom />
									</div>
								</section>
							) : null}
							<div
								className={cn(
									"min-w-0 space-y-6 lg:only:col-span-full lg:[&>section]:scroll-mt-32",
									material?.length && "[&>section]:scroll-mt-[calc(5rem+var(--material-max-height))]",
									material?.length && !twoColumns && "lg:[&>section]:scroll-mt-[calc(8rem+var(--material-max-height))]"
								)}
							>
								{groupQuestions.map((question) => (
									<QuestionCard key={question.number} question={question} attempt={attempt} onChange={updateResponse} />
								))}
							</div>
						</section>
					);
				})}
				<Button
					asChild
					className="bg-background hover:bg-accent hover:text-accent-foreground focus-visible:ring-ring/50 dark:border-input dark:bg-input/30 dark:hover:bg-input/50 inline-flex h-9 shrink-0 items-center border border-dashed px-4 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-[3px] lg:hidden"
				>
					<a href="#question-map">返回答题卡</a>
				</Button>
			</div>
		</div>
	);
}
