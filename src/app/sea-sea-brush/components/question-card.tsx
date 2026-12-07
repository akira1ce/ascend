import { Button } from "@animate-ui/react/primitives/buttons/button";
import { Bookmark } from "lucide-react";
import { Fragment } from "react";
import { cn } from "@/lib/utils";
import { type ContentBlock, type OptionKey, optionKeys, type Question } from "../types";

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
				className="border-border h-auto max-w-full border border-dashed bg-white"
			/>
		);
		return zoom ? (
			<a
				key={index}
				href={block.src}
				target="_blank"
				rel="noreferrer"
				className="group focus-visible:ring-ring block w-fit max-w-full focus-visible:ring-2"
			>
				{image}
				<span className="text-muted-foreground mt-1 block text-xs group-hover:underline">打开原图（新标签页）</span>
			</a>
		) : (
			<Fragment key={index}>{image}</Fragment>
		);
	});
}

export function QuestionCard({
	question,
	material,
	choice,
	marked,
	submitted,
	onSelect,
	onToggleMark,
}: {
	question: Question;
	material?: ContentBlock[];
	choice: OptionKey | undefined;
	marked: boolean;
	submitted: boolean;
	onSelect: (option: OptionKey) => void;
	onToggleMark: () => void;
}) {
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
						onClick={onToggleMark}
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
								answer && choice === option && choice !== answer.correctOption && "border-red-700/65 bg-red-50 dark:bg-red-950/35"
							)}
						>
							<input
								type="radio"
								name={id}
								checked={choice === option}
								onChange={() => onSelect(option)}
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
