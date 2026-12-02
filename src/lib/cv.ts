/*
 * Formatting for the CV page, which runs in the browser. Grouping and date
 * parsing live in the Vault (src/lib/server/vault.ts).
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
