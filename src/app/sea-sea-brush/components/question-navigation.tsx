import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Choices, Paper } from "../types";

export function QuestionNavigation({
	questions,
	choices,
	answered,
	submitted,
	onSubmit,
}: {
	questions: Paper["questions"];
	choices: Choices;
	answered: number;
	submitted: boolean;
	onSubmit: () => void;
}) {
	return (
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
				<Button onClick={onSubmit} className="mt-4 w-full">
					交卷
				</Button>
			)}
		</aside>
	);
}
