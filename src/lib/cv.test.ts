/// <reference types="bun" />
import { describe, expect, test } from 'bun:test';
import { formatCvDates, groupCredentials, parseYearMonth } from './cv';

const entry = (category: string, title: string, start = '2020-01') => ({ category, title, start });
const shape = (sections: { category: string; credentials: { title: string }[] }[]) =>
	sections.map((s) => [s.category, s.credentials.map((c) => c.title)]);

describe('formatCvDates', () => {
	test('an ongoing Credential reads "Present"', () => {
		expect(formatCvDates('2022-09')).toBe('Sep 2022 – Present');
	});

	test('a finished Credential shows both months', () => {
		expect(formatCvDates('2019-01', '2021-12')).toBe('Jan 2019 – Dec 2021');
	});

	test('a one-month Credential, like an award, shows a single month', () => {
		expect(formatCvDates('2023-03', '2023-03')).toBe('Mar 2023');
	});
});

describe('parseYearMonth', () => {
	test('accepts YYYY-MM', () => {
		expect(parseYearMonth('2022-09')).toBe('2022-09');
	});

	test('trims a full date down to its month', () => {
		expect(parseYearMonth('2022-09-14')).toBe('2022-09');
		expect(parseYearMonth(new Date('2022-09-14T00:00:00Z'))).toBe('2022-09');
	});

	test('blank means no date', () => {
		expect(parseYearMonth(undefined)).toBeUndefined();
		expect(parseYearMonth(null)).toBeUndefined();
		expect(parseYearMonth('  ')).toBeUndefined();
	});

	test('rejects anything that is not a year and month', () => {
		expect(() => parseYearMonth(2022)).toThrow();
		expect(() => parseYearMonth('Sep 2022')).toThrow();
		expect(() => parseYearMonth('2022-13')).toThrow();
	});
});

describe('groupCredentials', () => {
	test('sections follow cvOrder', () => {
		const sections = groupCredentials(
			[entry('Leadership', 'Captain'), entry('Education', 'BEng')],
			['Education', 'Leadership']
		);
		expect(shape(sections)).toEqual([
			['Education', ['BEng']],
			['Leadership', ['Captain']]
		]);
	});

	test('folders missing from cvOrder are appended alphabetically', () => {
		const sections = groupCredentials(
			[entry('Volunteering', 'Food bank'), entry('Awards', 'Prize'), entry('Education', 'BEng')],
			['Education']
		);
		expect(shape(sections).map(([category]) => category)).toEqual([
			'Education',
			'Awards',
			'Volunteering'
		]);
	});

	test('categories with no Credentials are hidden', () => {
		const sections = groupCredentials(
			[entry('Leadership', 'Captain')],
			['Education', 'Leadership']
		);
		expect(shape(sections)).toEqual([['Leadership', ['Captain']]]);
	});

	test('Credentials within a section are newest first by start', () => {
		const sections = groupCredentials(
			[
				entry('Education', 'GCSEs', '2014-09'),
				entry('Education', 'BEng', '2022-09'),
				entry('Education', 'A-levels', '2019-09')
			],
			['Education']
		);
		expect(shape(sections)).toEqual([['Education', ['BEng', 'A-levels', 'GCSEs']]]);
	});
});
