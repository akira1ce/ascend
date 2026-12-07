import { LibraryBig, Ship } from "lucide-react";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";

export function SiteHeader() {
	return (
		<header className="bg-background/25 backdrop-blur sticky top-0 z-50">
			<div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5 sm:px-8">
				<Link className="flex min-h-10 items-center gap-3 rounded-full pr-2" href="/" aria-label="ASCEND 首页">
					<span className="flex size-9 shrink-0 items-center justify-center">
						<Ship className="size-4" aria-hidden="true" />
					</span>
					<span className="flex items-baseline gap-3">
						<span className="text-base font-semibold">ASCEND</span>
						<span className="text-muted-foreground hidden text-xs md:inline">公考积累工具</span>
					</span>
				</Link>

				<nav className="flex items-center gap-1.5" aria-label="主导航">
					<Link href="/#tools" className="px-2.5 sm:px-3" aria-label="查看全部内容" title="查看全部内容">
						<LibraryBig className="size-4 shrink-0" aria-hidden="true" />
					</Link>
					<span className="bg-border mx-1 h-5 w-px" aria-hidden="true" />
					<ThemeToggle />
				</nav>
			</div>
		</header>
	);
}
