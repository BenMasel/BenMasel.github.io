/// <reference types="bun" />
import { describe, expect, test } from 'bun:test';
import { formatCvDates } from './cv';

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
