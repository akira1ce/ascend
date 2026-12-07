import * as DialogPrimitive from "@animate-ui/react/primitives/radix-ui/dialog";
import { Button } from "@animate-ui/react/primitives/buttons/button";
import { Bookmark, X } from "lucide-react";
import { Fragment } from "react";
import { cn } from "@/lib/utils";
import { optionKeys } from "../constant";
import type { AttemptItem, ContentBlock, PracticeAttempt, Question } from "../types";

export function Content({ blocks, zoom = false }: { blocks: ContentBlock[]; zoom?: boolean }) {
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
				className="h-auto max-w-full bg-white has-[+img]:mbe-0"
			/>
		);
		return zoom ? (
			<DialogPrimitive.Root key={index}>
				<DialogPrimitive.Trigger
					aria-label={`放大图片：${block.alt}`}
					className="focus-visible:ring-ring block w-fit max-w-full cursor-zoom-in focus-visible:ring-2 has-[+button]:mbe-0"
				>
					{image}
				</DialogPrimitive.Trigger>
				<DialogPrimitive.Portal>
					<DialogPrimitive.Overlay className="fixed inset-0 z-60 bg-black/35" />
					<DialogPrimitive.Content className="border-border bg-background fixed top-1/2 left-1/2 z-70 flex max-h-[calc(100dvh-2rem)] w-max max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col gap-2 border border-dashed p-3">
						<DialogPrimitive.Title className="sr-only">图片预览</DialogPrimitive.Title>
						<DialogPrimitive.Close
							aria-label="关闭图片预览"
							className="text-muted-foreground hover:bg-muted focus-visible:ring-ring grid size-11 shrink-0 cursor-pointer place-items-center self-end outline-none focus-visible:ring-2"
						>
							<X className="size-4" aria-hidden="true" />
						</DialogPrimitive.Close>
						<div className="min-h-0 overflow-auto">{image}</div>
					</DialogPrimitive.Content>
				</DialogPrimitive.Portal>
			</DialogPrimitive.Root>
		) : (
			<Fragment key={index}>{image}</Fragment>
		);
	});
}

export function QuestionCard({
	question,
	material,
	attempt,
	onChange,
}: {
	question: Question;
	material?: ContentBlock[];
	attempt: PracticeAttempt;
	onChange: (number: number, patch: Partial<AttemptItem>) => void;
}) {
	const { items, submitted } = attempt;
	const response = items.find((item) => item.number === question.number);
	const choice = response?.choice;
	const marked = response?.marked ?? false;
	const id = `question-${question.number}`;
	const answer = submitted ? question.answer : undefined;
	return (
		<section
			id={id}
			tabIndex={-1}
			aria-labelledby={`${id}-title`}
			className="border-border bg-card min-w-0 scroll-mt-24 border border-dashed"
		>
			<header className="border-border/70 flex min-h-14 items-center justify-between gap-3 border-b border-dashed px-4 py-1.5 sm:px-6">
				<h2 id={`${id}-title`} className="text-sm font-medium">
					第 <span className="font-mono font-semibold tabular-nums">{question.number}</span> 题
				</h2>
				{(!submitted || marked) && (
					<Button
						type="button"
						disabled={submitted}
						aria-pressed={marked}
						aria-label={`第 ${question.number} 题，有疑问`}
						onClick={() => onChange(question.number, { marked: !marked })}
						className={cn(
							"text-muted-foreground hover:bg-accent focus-visible:ring-ring/50 dark:hover:bg-accent/50 inline-grid h-9 shrink-0 place-items-center px-2.5 transition-colors outline-none focus-visible:ring-[3px] disabled:pointer-events-none",
							marked && "bg-amber-50 text-amber-800 hover:bg-amber-100 hover:text-amber-900 dark:bg-amber-950/50 dark:text-amber-300"
						)}
					>
						<Bookmark aria-hidden="true" className={cn("size-3.5", marked && "fill-current")} />
					</Button>
				)}
			</header>
			<div className="space-y-6 px-4 py-5 sm:px-6 sm:py-7">
				{material?.length ? (
					<section aria-label="材料" className="bg-muted/45 space-y-3 p-3 text-sm leading-7 sm:p-4 sm:text-base">
						<Content blocks={material} zoom />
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
								"border-border flex min-h-12 items-start gap-3 border border-dashed px-3 py-3 text-sm leading-6 sm:text-base",
								!submitted && "hover:bg-muted/55 cursor-pointer",
								choice === option && !answer && "border-amber-600 bg-amber-50 dark:bg-amber-950/35",
								answer?.correctOption === option && "border-emerald-700/65 bg-emerald-50 dark:bg-emerald-950/35",
								answer && choice === option && answer.correctOption !== option && "border-red-700/65 bg-red-50 dark:bg-red-950/35"
							)}
						>
							<input
								type="radio"
								name={id}
								checked={choice === option}
								onChange={() => onChange(question.number, { choice: option })}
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
					<section aria-label="答案解析" className="border-border space-y-3 border-t border-dashed pt-4 text-sm leading-7 sm:text-base">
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
}
