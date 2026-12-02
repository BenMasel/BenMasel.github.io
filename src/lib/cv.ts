/*
 * Pure helpers for the CV page. No SvelteKit or filesystem imports, so this
 * module can be unit-tested directly.
 */

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatYearMonth(value: string) {
	const [year, month] = value.split('-');
	return `${MONTHS[Number(month) - 1]} ${year}`;
}

/**
 * `2022-09`, blank → `Sep 2022 – Present`. A Credential that starts and ends in
 * the same month (an award, say) shows just that month.
 */
export function formatCvDates(start: string, end?: string) {
	if (end === start) return formatYearMonth(start);
	return `${formatYearMonth(start)} – ${end ? formatYearMonth(end) : 'Present'}`;
}

/**
 * A frontmatter `start:`/`end:` value → `YYYY-MM`, or undefined when blank.
 * Full dates are trimmed to their month. Throws on anything else.
 */
export function parseYearMonth(value: unknown): string | undefined {
	if (value === undefined || value === null) return undefined;
	if (value instanceof Date) return value.toISOString().slice(0, 7);
	if (typeof value === 'string') {
		const trimmed = value.trim();
		if (!trimmed) return undefined;
		const m = trimmed.match(/^(\d{4})-(\d{2})(?:-\d{2})?$/);
		if (m && Number(m[2]) >= 1 && Number(m[2]) <= 12) return `${m[1]}-${m[2]}`;
	}
	throw new Error(`expected a year and month like 2022-09, got ${JSON.stringify(value)}`);
}

export interface CvSection<T> {
	category: string;
	credentials: T[];
}

/**
 * Credentials → CV sections. Categories in `order` come first, in that order,
 * then any others alphabetically; empty categories are dropped. Within a
 * section, Credentials are newest first by `start`. See docs/adr/0001-cv-categories-from-folders.md.
 */
export function groupCredentials<T extends { category: string; start: string }>(
	credentials: T[],
	order: readonly string[]
): CvSection<T>[] {
	const unlisted = [...new Set(credentials.map((c) => c.category))]
		.filter((category) => !order.includes(category))
		.sort((a, b) => a.localeCompare(b));

	return [...order, ...unlisted]
		.map((category) => ({
			category,
			credentials: credentials
				.filter((c) => c.category === category)
				.sort((a, b) => b.start.localeCompare(a.start))
		}))
		.filter((s) => s.credentials.length);
}
