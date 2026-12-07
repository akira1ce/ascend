import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function parseStoredValue(raw: string | null) {
	try {
		return JSON.parse(raw ?? "null");
	} catch {
		return null;
	}
}

export function parseStoredObject(raw: string | null): Record<string, unknown> {
	const saved = parseStoredValue(raw);
	return saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
}
