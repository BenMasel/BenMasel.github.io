/// <reference types="bun" />
import { describe, expect, test } from 'bun:test';
import { renderMarkdown } from './render';

const render = async (markdown: string) =>
	(
		await renderMarkdown(markdown, {
			links: { resolve: () => undefined, onUnresolved: () => {} },
			demos: { available: [], file: 'test.md' }
		})
	).html;

describe('headings', () => {
	test('sit one level below the page title, so a note never has a second <h1>', async () => {
		const html = await render('# One\n## Two\n### Three');
		expect(html).toContain('<h2 id="one">One</h2>');
		expect(html).toContain('<h3 id="two">Two</h3>');
		expect(html).toContain('<h4 id="three">Three</h4>');
		expect(html).not.toContain('<h1');
	});

	test('bottom out at <h6>', async () => {
		const html = await render('##### Five\n###### Six');
		expect(html).toContain('<h6 id="five">Five</h6>');
		expect(html).toContain('<h6 id="six">Six</h6>');
	});
});

describe('line breaks', () => {
	test('a single newline inside a paragraph is a line break, as in Obsidian', async () => {
		expect(await render('Line one\nLine two')).toContain('Line one<br>\nLine two');
	});
});

describe('block ids', () => {
	test('are dropped from the end of a paragraph', async () => {
		expect(await render('Some text ^abc-123')).toBe('<p>Some text</p>');
	});

	test('are dropped from the end of a list item', async () => {
		expect(await render('- item ^x1')).toContain('<li>item</li>');
	});

	test('on a line of their own leave nothing behind', async () => {
		const html = await render('| a |\n|---|\n| 1 |\n\n^table-id');
		expect(html).not.toContain('^table-id');
		expect(html).not.toContain('<p></p>');
	});

	test('a caret mid-sentence is left alone', async () => {
		expect(await render('2 ^3 is eight')).toBe('<p>2 ^3 is eight</p>');
	});
});
