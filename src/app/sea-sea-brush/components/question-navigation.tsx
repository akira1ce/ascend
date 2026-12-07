import { Bookmark, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Choices, Paper } from "../types";

export function QuestionNavigation({
	questions,
	choices,
	marked,
	answered,
	submitted,
	onSubmit,
}: {
	questions: Paper["questions"];
	choices: Choices;
	marked: number[];
	answered: number;
	submitted: boolean;
	onSubmit: () => void;
}) {
	return (
		<aside
			id="question-map"
			className="border-border bg-card scroll-mt-24 rounded-xl border p-4 lg:sticky lg:top-20 lg:order-last"
			aria-labelledby="question-map-title"
		>
			<div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
				<h2 id="question-map-title" className="text-sm font-semibold">
					答题卡
				</h2>
				<p aria-live="polite" className="text-muted-foreground text-xs tabular-nums">
					已答 {answered}/{questions.length} · 标记 {marked.length}
				</p>
			</div>
			<progress
				value={answered}
				max={questions.length}
				aria-label="作答进度"
				className="bg-muted mt-3 block h-1 w-full appearance-none overflow-hidden rounded-full [&::-moz-progress-bar]:bg-sky-600 [&::-webkit-progress-bar]:bg-transparent [&::-webkit-progress-value]:bg-sky-600"
			/>
			<div className="mt-4 grid grid-cols-7 gap-1.5 lg:grid-cols-5">
				{questions.map(({ number, answer }) => {
					const selected = choices[number];
					const correct = selected === answer.correctOption;
					const status = !selected ? "未作答" : !submitted ? "已作答" : correct ? "答对" : "答错";
					const isMarked = marked.includes(number);
					const ResultIcon = correct ? Check : X;
					return (
						<a
							key={number}
							href={`#question-${number}`}
							aria-label={`第 ${number} 题，${status}${isMarked ? "，有疑问" : ""}`}
							className={cn(
								"outline-ring relative grid min-h-9 place-items-center rounded-md font-mono text-xs tabular-nums hover:underline focus-visible:outline-2 focus-visible:outline-offset-2",
								!selected && "bg-muted/60 text-muted-foreground hover:bg-muted",
								selected && "font-semibold",
								selected && !submitted && "bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200",
								submitted && correct && "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200",
								submitted && selected && !correct && "bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-200"
							)}
						>
							{number}
							{isMarked && (
								<Bookmark aria-hidden="true" className="absolute end-1 top-1 size-2.5 fill-current text-amber-700 dark:text-amber-300" />
							)}
							{submitted && selected && <ResultIcon aria-hidden="true" className="absolute end-1 bottom-0.5 size-2.5" />}
						</a>
					);
				})}
			</div>
			{!submitted && (
				<Button onClick={onSubmit} className="mt-4 w-full">
					交卷
				</Button>
			)}
		</aside>
	);
}
