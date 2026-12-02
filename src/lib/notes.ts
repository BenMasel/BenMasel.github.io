/*
 * Pure helpers for the /notes section. No SvelteKit or filesystem imports, so
 * this module can be unit-tested directly. See docs/adr/0002-study-notes-topics-from-folders.md.
 */

export interface TopicGroup<T> {
	topic: string;
	notes: T[];
}

/** Reading order within a topic: `order:` ascending first, then the rest by title. */
function byReadingOrder(
	a: { title: string; order?: number },
	b: { title: string; order?: number }
) {
	const ao = a.order ?? Infinity;
	const bo = b.order ?? Infinity;
	return ao === bo ? a.title.localeCompare(b.title) : ao - bo;
}

/**
 * Study notes → Topics. Topics are alphabetical and those with no Study notes
 * (e.g. only an intro) are dropped; notes within a topic are in reading order.
 */
export function groupTopics<T extends { topic: string; title: string; order?: number }>(
	topics: string[],
	notes: T[]
): TopicGroup<T>[] {
	return [...topics]
		.sort((a, b) => a.localeCompare(b))
		.map((topic) => ({
			topic,
			notes: notes.filter((n) => n.topic === topic).sort(byReadingOrder)
		}))
		.filter((t) => t.notes.length);
}

/** The notes either side of `list[index]`, for ← previous / next → links. */
export function neighbours<T>(list: readonly T[], index: number): { previous?: T; next?: T } {
	return { previous: index > 0 ? list[index - 1] : undefined, next: list[index + 1] };
}
