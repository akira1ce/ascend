"use client";

import { Button } from "@animate-ui/react/primitives/buttons/button";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

export function ThemeToggle() {
	const { resolvedTheme, setTheme } = useTheme();

	function toggleTheme() {
		setTheme(resolvedTheme === "dark" ? "light" : "dark");
	}

	return (
		<Button
			type="button"
			className="hover:bg-accent focus-visible:ring-ring/50 dark:hover:bg-accent/50 relative inline-grid size-10 shrink-0 cursor-pointer place-items-center rounded-md transition-colors outline-none focus-visible:ring-[3px]"
			onClick={toggleTheme}
			aria-label="切换深浅主题"
			title="切换深浅主题"
		>
			<Sun
				aria-hidden="true"
				className="size-4 scale-100 opacity-100 transition-[scale,opacity] duration-150 dark:scale-90 dark:opacity-0"
			/>
			<Moon
				aria-hidden="true"
				className="absolute size-4 scale-90 opacity-0 transition-[scale,opacity] duration-150 dark:scale-100 dark:opacity-100"
			/>
			<span className="sr-only">切换深浅主题</span>
		</Button>
	);
}
