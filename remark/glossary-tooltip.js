import fs from 'node:fs';
import path from 'node:path';
import { visit } from 'unist-util-visit';
import { parse as parseYaml } from 'yaml';

const glossaryDir = path.resolve('content/glossary');

/** @typedef {{ term: string, definition: string }} GlossaryEntry */

/** @returns {Map<string, GlossaryEntry>} */
function loadGlossary() {
	const map = new Map();
	if (!fs.existsSync(glossaryDir)) return map;

	for (const filename of fs.readdirSync(glossaryDir)) {
		if (!filename.endsWith('.md')) continue;

		const raw = fs.readFileSync(path.join(glossaryDir, filename), 'utf-8');
		const match = raw.match(/^---\n([\s\S]*?)\n---/);
		if (!match) continue;

		const frontmatter = parseYaml(match[1]);
		if (!frontmatter?.term || !frontmatter?.definition) continue;

		const slug = filename.replace(/\.md$/, '').toLowerCase();
		map.set(slug, frontmatter);
	}

	return map;
}

function linkText(node) {
	let text = '';
	visit(node, 'text', (child) => {
		text += child.value;
	});
	return text;
}

/**
 * Replaces markdown links that point at a glossary page with a `Tooltip` showing its
 * definition, numbered footnote-style in order of first mention, and appends a
 * `Glossary` section listing every term used in the document.
 */
export function remarkGlossaryTooltip() {
	return (tree) => {
		const glossary = loadGlossary();
		if (glossary.size === 0) return;

		/** @type {Map<string, { number: number, term: string, definition: string }>} */
		const used = new Map();

		visit(tree, 'link', (node, index, parent) => {
			if (!parent || index === undefined) return;
			if (/^([a-z]+:)?\/\//i.test(node.url ?? '')) return;

			const slug = path.basename(node.url ?? '', '.md').toLowerCase();
			const entry = glossary.get(slug);
			if (!entry) return;

			if (!used.has(slug)) {
				used.set(slug, { number: used.size + 1, term: entry.term, definition: entry.definition });
			}
			const { number, term, definition } =
				/** @type {{ number: number, term: string, definition: string }} */ (used.get(slug));

			const label = JSON.stringify(linkText(node) || term);
			const info = JSON.stringify(definition);

			parent.children[index] = {
				type: 'html',
				value: `<Tooltip label={${label}} info={${info}} number={${number}} />`
			};
		});

		if (used.size > 0) {
			tree.children.unshift({
				type: 'html',
				value: `<script>\n\timport Tooltip from '$lib/components/Tooltip.svelte';\n\timport Glossary from '$lib/components/Glossary.svelte';\n</script>`
			});

			tree.children.push({
				type: 'html',
				value: `<Glossary entries={${JSON.stringify(Array.from(used.values()))}} />`
			});
		}
	};
}
