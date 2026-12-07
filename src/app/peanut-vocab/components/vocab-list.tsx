"use client";

import * as DialogPrimitive from "@animate-ui/react/primitives/radix-ui/dialog";
import { ChevronRight, X } from "lucide-react";
import { useRef, useState } from "react";
import type { VocabEntry, VocabGroup } from "../vocabulary";

export function VocabList({ groups }: { groups: VocabGroup[] }) {
	const [activeEntry, setActiveEntry] = useState<VocabEntry | null>(null);
	const opener = useRef<HTMLButtonElement>(null);

	return (
		<div className="mx-auto w-full max-w-6xl space-y-4 px-5 py-10 pb-24 sm:px-8 sm:py-14 sm:pb-28">
			{groups.map((group) => (
				<section
					key={`${group.name}-${group.entries[0].id}`}
					className="grid gap-4 py-5 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-12 lg:py-7"
				>
					<header className="flex items-center justify-between gap-4 self-start lg:block lg:pt-3">
						<h2 className="max-w-56 text-xl leading-7 font-bold text-balance">{group.name}</h2>
						<p className="bg-muted text-muted-foreground mt-2 shrink-0 rounded-full px-2.5 py-1 font-mono text-[0.6875rem] tabular-nums lg:inline-flex">
							{group.entries.length} 条
						</p>
					</header>

					<div className="grid gap-1 sm:grid-cols-2 sm:gap-x-4 xl:grid-cols-3">
						{group.entries.map((entry) => (
							<button
								key={entry.id}
								type="button"
								aria-haspopup="dialog"
								onClick={(event) => {
									opener.current = event.currentTarget;
									setActiveEntry(entry);
								}}
								className="hover:bg-muted/70 focus-visible:ring-ring grid min-h-18 cursor-pointer grid-cols-[2.75rem_minmax(0,1fr)_1.25rem] items-center px-3 py-2.5 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-inset"
							>
								<span className="text-muted-foreground font-mono text-xs tabular-nums">{String(entry.id).padStart(3, "0")}</span>
								<span className="min-w-0 pr-3">
									<span className="text-lg leading-7 font-semibold">{entry.term}</span>
									<span className="text-muted-foreground mt-0.5 block text-sm leading-5">{entry.distinction}</span>
								</span>
								<ChevronRight className="text-muted-foreground size-4" aria-hidden="true" />
							</button>
						))}
					</div>
				</section>
			))}
			<DialogPrimitive.Root open={activeEntry !== null} onOpenChange={(open) => !open && setActiveEntry(null)}>
				<DialogPrimitive.Portal>
					<DialogPrimitive.Overlay className="fixed inset-0 z-60 bg-black/35" />
					<DialogPrimitive.Content
						onCloseAutoFocus={(event) => {
							event.preventDefault();
							opener.current?.focus({ preventScroll: true });
						}}
						className="border-border bg-background fixed top-1/2 left-1/2 z-70 max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto border border-dashed p-5 sm:p-6"
					>
						<div className="flex items-start justify-between gap-4">
							<div className="min-w-0">
								<p className="text-muted-foreground text-xs">{activeEntry?.group}</p>
								<DialogPrimitive.Title className="mt-2 text-2xl font-semibold wrap-break-word">{activeEntry?.term}</DialogPrimitive.Title>
							</div>
							<DialogPrimitive.Close
								aria-label="关闭释义"
								className="text-muted-foreground hover:bg-muted focus-visible:ring-ring grid size-11 shrink-0 cursor-pointer place-items-center outline-none focus-visible:ring-2"
							>
								<X className="size-4" aria-hidden="true" />
							</DialogPrimitive.Close>
						</div>
						<div className="border-border mt-4 space-y-4 border-t border-dashed pt-4">
							<div>
								<p className="text-muted-foreground text-xs">简释</p>
								<p className="mt-1 text-base font-medium">{activeEntry?.distinction}</p>
							</div>
							<div>
								<p className="text-muted-foreground text-xs">完整释义</p>
								<DialogPrimitive.Description className="mt-1 text-base leading-7 whitespace-pre-line">
									{activeEntry?.meaning}
								</DialogPrimitive.Description>
							</div>
						</div>
					</DialogPrimitive.Content>
				</DialogPrimitive.Portal>
			</DialogPrimitive.Root>
		</div>
	);
}
