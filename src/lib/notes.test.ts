/// <reference types="bun" />
import { describe, expect, test } from 'bun:test';
import { groupTopics, neighbours } from './notes';

const note = (topic: string, title: string, order?: number) => ({ topic, title, order });
const shape = (topics: { topic: string; notes: { title: string }[] }[]) =>
	topics.map((t) => [t.topic, t.notes.map((n) => n.title)]);

describe('groupTopics', () => {
	test('topics are alphabetical', () => {
		const topics = groupTopics(
			['Units', 'Rust', 'C'],
			[note('Units', 'ENG1001'), note('Rust', 'Ownership'), note('C', 'Pointers')]
		);
		expect(shape(topics).map(([topic]) => topic)).toEqual(['C', 'Rust', 'Units']);
	});

	test('a topic with no Study notes (say, only an intro) is hidden', () => {
		const topics = groupTopics(['Rust', 'Zig'], [note('Rust', 'Ownership')]);
		expect(shape(topics)).toEqual([['Rust', ['Ownership']]]);
	});

	test('within a topic, Study notes with order: come first (ascending), then the rest alphabetically', () => {
		const topics = groupTopics(
			['Rust'],
			[
				note('Rust', 'Traits'),
				note('Rust', 'Lifetimes', 2),
				note('Rust', 'Cargo'),
				note('Rust', 'Ownership', 1)
			]
		);
		expect(shape(topics)).toEqual([['Rust', ['Ownership', 'Lifetimes', 'Cargo', 'Traits']]]);
	});
});

describe('neighbours', () => {
	const series = ['Ownership', 'Lifetimes', 'Traits'];

	test('a middle note links both ways', () => {
		expect(neighbours(series, 1)).toEqual({ previous: 'Ownership', next: 'Traits' });
	});

	test('the first note has no previous, the last no next', () => {
		expect(neighbours(series, 0)).toEqual({ previous: undefined, next: 'Lifetimes' });
		expect(neighbours(series, 2)).toEqual({ previous: 'Lifetimes', next: undefined });
	});

	test('a lone note has neither', () => {
		expect(neighbours(['Ownership'], 0)).toEqual({ previous: undefined, next: undefined });
	});
});
