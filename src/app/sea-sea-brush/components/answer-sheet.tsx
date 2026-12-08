import { Button } from "@animate-ui/react/primitives/buttons/button";
import { useClickAway, useLocalStorageState, useUpdateEffect } from "ahooks";
import { Bookmark, Check, Grid2X2, X } from "lucide-react";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type { AttemptItem } from "../types";
import { deserializeElapsedSeconds } from "../util";

export function AnswerSheet({
	items,
	submitted,
	onSubmit,
	onRetry,
	timerKey,
}: {
	items: AttemptItem[];
	submitted: boolean;
	onSubmit: () => void;
	onRetry: () => void;
	timerKey: string;
}) {
	const [seconds, setSeconds] = useLocalStorageState<number>(timerKey, {
		defaultValue: 0,
		getInitialValueInEffect: true,
		deserializer: deserializeElapsedSeconds,
	});
	const [running, setRunning] = useState(false);
	const [open, setOpen] = useState(false);
	const containerRef = useRef<HTMLDivElement>(null);
	const triggerRef = useRef<HTMLButtonElement>(null);
	const resultHeading = useRef<HTMLHeadingElement>(null);
	const answered = items.filter((item) => item.choice !== undefined).length;
	const score = submitted ? items.filter((item) => item.isCorrect === true).length : 0;
	const accuracy = items.length ? Math.round((score * 100) / items.length) : 0;
	const elapsed = `用时 ${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

	useClickAway(() => setOpen(false), containerRef);

	useEffect(() => {
		if (submitted) resultHeading.current?.focus({ preventScroll: true });
	}, [submitted]);

	useUpdateEffect(() => {
		setRunning(false);
		if (!submitted) setSeconds(0);
	}, [submitted, setSeconds]);

	const tick = useEffectEvent(() => {
		if (!submitted && running && !document.hidden) setSeconds((current = 0) => current + 1);
	});

	useEffect(() => {
		if (submitted || !running) return;
		const interval = window.setInterval(tick, 1000);
		return () => window.clearInterval(interval);
	}, [submitted, running]);

	const panel = (
		<aside
			id="question-map"
			className={cn(
				"border-border bg-card scroll-mt-24 border border-dashed p-4 lg:absolute lg:top-full lg:right-0 lg:mt-2 lg:max-h-[calc(100dvh-9rem)] lg:w-60 lg:overflow-y-auto",
				open ? "lg:motion-safe:animate-in lg:motion-safe:fade-in-0 lg:motion-safe:slide-in-from-top-1" : "lg:hidden"
			)}
			aria-labelledby="question-map-title"
		>
			<div className="flex min-h-9 flex-wrap items-center justify-between gap-x-3 gap-y-1">
				<div>
					<h2 id="question-map-title" className="text-sm font-semibold">
						答题卡
					</h2>
					{submitted && (
						<h3 ref={resultHeading} tabIndex={-1} className="text-muted-foreground text-xs tabular-nums">
							正确率 {accuracy}%
						</h3>
					)}
				</div>
				<p role="timer" className="text-muted-foreground flex font-mono text-xs tabular-nums">
					{submitted ? (
						elapsed
					) : (
						<Button
							type="button"
							onClick={() => setRunning((running) => !running)}
							className="hover:bg-muted focus-visible:ring-ring inline-flex min-h-9 cursor-pointer items-center gap-1.5 px-2 whitespace-nowrap outline-none focus-visible:ring-2"
						>
							{elapsed}
							<span className="text-foreground">{running ? "暂停" : seconds > 0 ? "继续" : "开始"}</span>
						</Button>
					)}
				</p>
			</div>
			<progress
				value={answered}
				max={items.length}
				aria-label="作答进度"
				className="bg-muted mt-3 block h-1 w-full appearance-none overflow-hidden [&::-moz-progress-bar]:bg-sky-600 [&::-webkit-progress-bar]:bg-transparent [&::-webkit-progress-value]:bg-sky-600"
			/>
			<div className="mt-4 grid grid-cols-7 gap-1.5 lg:grid-cols-5">
				{items.map((item) => {
					const status = !item.choice ? "未作答" : item.isCorrect === undefined ? "已作答" : item.isCorrect ? "答对" : "答错";
					const ResultIcon = item.isCorrect ? Check : X;
					return (
						<a
							key={item.number}
							href={`#question-${item.number}`}
							onClick={() => setOpen(false)}
							aria-label={`第 ${item.number} 题，${status}${item.marked ? "，有疑问" : ""}`}
							className={cn(
								"outline-ring relative grid min-h-9 place-items-center font-mono text-xs tabular-nums hover:underline focus-visible:outline-2 focus-visible:outline-offset-2",
								!item.choice && "bg-muted/60 text-muted-foreground hover:bg-muted",
								item.choice && "font-semibold",
								item.choice && item.isCorrect === undefined && "bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200",
								item.isCorrect === true && "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200",
								item.isCorrect === false && "bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-200"
							)}
						>
							{item.number}
							{item.marked && (
								<Bookmark aria-hidden="true" className="absolute end-1 top-1 size-2.5 fill-current text-amber-700 dark:text-amber-300" />
							)}
							{item.isCorrect !== undefined && <ResultIcon aria-hidden="true" className="absolute end-1 bottom-0.5 size-2.5" />}
						</a>
					);
				})}
			</div>
			<Button
				type="button"
				onClick={submitted ? onRetry : onSubmit}
				className="bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:ring-ring/50 mt-4 h-9 w-full px-4 text-sm font-medium transition-colors outline-none focus-visible:ring-[3px]"
			>
				{submitted ? "重做本卷" : "交卷"}
			</Button>
		</aside>
	);

	return (
		<div
			ref={containerRef}
			onKeyDown={(event) => {
				if (event.key === "Escape" && open) {
					setOpen(false);
					triggerRef.current?.focus();
				}
			}}
		>
			<Button
				ref={triggerRef}
				type="button"
				aria-controls="question-map"
				aria-expanded={open}
				aria-label={`答题卡，已答 ${answered}/${items.length} 题`}
				title="答题卡"
				onClick={() => setOpen((open) => !open)}
				className="border-border text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:ring-ring/50 aria-expanded:bg-muted aria-expanded:text-foreground hidden h-9 cursor-pointer items-center gap-2 border border-dashed px-3 font-mono text-sm font-medium tabular-nums outline-none focus-visible:ring-[3px] lg:inline-flex"
			>
				<Grid2X2 aria-hidden="true" className="size-4" />
				{elapsed}
			</Button>
			{panel}
		</div>
	);
}
