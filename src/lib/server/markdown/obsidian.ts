import type { Element, Root as HastRoot } from 'hast';
import { toString as hastToString } from 'hast-util-to-string';
import type { Blockquote, PhrasingContent, Root } from 'mdast';
import { SKIP, visit } from 'unist-util-visit';
import { escapeHtml } from './escape';
import { slugifyHeading } from './wikilinks';

/** `> [!note] Title` callouts → `<div class="callout" data-callout="note">`. */
export function remarkCallouts() {
	return (tree: Root) => {
		visit(tree, 'blockquote', (node: Blockquote) => {
			const first = node.children[0];
			if (first?.type !== 'paragraph') return;
			const lead = first.children[0];
			if (lead?.type !== 'text') return;

			const match = lead.value.match(/^\[!([\w-]+)\][+-]?[ \t]*([^\n]*)\n?/);
			if (!match) return;

			const type = match[1].toLowerCase();
			const title = match[2].trim() || type[0].toUpperCase() + type.slice(1);

			lead.value = lead.value.slice(match[0].length);
			if (!lead.value) first.children.shift();
			if (first.children[0]?.type === 'break') first.children.shift();
			if (first.children.length === 0) node.children.shift();

			node.data = { hName: 'div', hProperties: { className: ['callout'], dataCallout: type } };
			node.children.unshift({
				type: 'paragraph',
				data: { hName: 'div', hProperties: { className: ['callout-title'] } },
				children: [{ type: 'text', value: title }]
			});
		});
	};
}

/** `==highlight==` → `<mark>`. */
export function remarkHighlights() {
	return (tree: Root) => {
		visit(tree, 'text', (node, index, parent) => {
			if (!parent || index === undefined || !node.value.includes('==')) return;

			const parts: PhrasingContent[] = [];
			let last = 0;
			for (const m of node.value.matchAll(/==([^=\n]+?)==/g)) {
				if (m.index > last) parts.push({ type: 'text', value: node.value.slice(last, m.index) });
				parts.push({ type: 'html', value: `<mark>${escapeHtml(m[1])}</mark>` });
				last = m.index + m[0].length;
			}
			if (parts.length === 0) return;
			if (last < node.value.length) parts.push({ type: 'text', value: node.value.slice(last) });

			parent.children.splice(index, 1, ...parts);
			return [SKIP, index + parts.length];
		});
	};
}

export interface DemoOptions {
	/** Component names available in `src/lib/demos/`, e.g. `UartTiming`. */
	available: string[];
	file: string;
}

export function demoComponentName(name: string) {
	return name
		.split(/[^a-zA-Z0-9]+/)
		.filter(Boolean)
		.map((w) => w[0].toUpperCase() + w.slice(1))
		.join('');
}

/**
 * ```demo uart-timing``` (or the name on the block's first line) → a placeholder
 * the article page mounts `src/lib/demos/UartTiming.svelte` into. Unknown names
 * fail the build: a demo is something you meant to ship.
 */
export function remarkDemos(options: DemoOptions) {
	return (tree: Root) => {
		visit(tree, 'code', (node, index, parent) => {
			if (node.lang !== 'demo' || !parent || index === undefined) return;

			const name = (node.meta || node.value).trim().split(/\s+/)[0] ?? '';
			const component = demoComponentName(name);
			if (!options.available.includes(component)) {
				const known = options.available.length ? options.available.join(', ') : 'none yet';
				throw new Error(
					`${options.file}: demo "${name}" needs src/lib/demos/${component}.svelte (available: ${known}).`
				);
			}

			parent.children.splice(index, 1, {
				type: 'html',
				value: `<div class="demo" data-demo="${escapeHtml(component)}"></div>`
			});
			return [SKIP, index + 1];
		});
	};
}

/**
 * Obsidian only treats `$…$` as math when there's no space just inside the
 * dollars, so "costs $5 and $10" stays prose. remark-math is looser; undo its
 * matches that Obsidian wouldn't make.
 */
export function remarkObsidianInlineMath() {
	return (tree: Root) => {
		visit(tree, 'inlineMath', (node, index, parent) => {
			if (!parent || index === undefined || !/^\s|\s$/.test(node.value)) return;
			parent.children.splice(index, 1, { type: 'text', value: '$' + node.value + '$' });
		});
	};
}

/**
 * The page renders the note's title as its `<h1>`, so a note's own `# Heading`
 * becomes an `<h2>` (and so on down, stopping at `<h6>`).
 */
export function remarkDemoteHeadings() {
	return (tree: Root) => {
		visit(tree, 'heading', (node) => {
			node.depth = Math.min(node.depth + 1, 6) as typeof node.depth;
		});
	};
}

const BLOCK_ID = /(?:^|[ \t]+)\^[A-Za-z0-9-]+[ \t]*$/;

/**
 * Obsidian `^block-id` markers (at the end of a paragraph, list item or heading,
 * or alone on a line after a table) are link targets, not text.
 */
export function remarkBlockIds() {
	return (tree: Root) => {
		visit(tree, 'text', (node, index, parent) => {
			if (!parent || index !== parent.children.length - 1) return;
			if (!BLOCK_ID.test(node.value)) return;
			node.value = node.value.replace(BLOCK_ID, '');
		});
		visit(tree, 'paragraph', (node, index, parent) => {
			if (!parent || index === undefined) return;
			const empty = node.children.every((c) => c.type === 'text' && !c.value.trim());
			if (!empty) return;
			parent.children.splice(index, 1);
			return [SKIP, index];
		});
	};
}

/** Gives headings ids so `[[Note#Heading]]` links land on them. */
export function rehypeHeadingIds() {
	return (tree: HastRoot) => {
		const seen = new Map<string, number>();
		visit(tree, 'element', (node: Element) => {
			if (!/^h[1-6]$/.test(node.tagName) || node.properties.id) return;
			const base = slugifyHeading(hastToString(node));
			if (!base) return;
			const count = seen.get(base) ?? 0;
			seen.set(base, count + 1);
			node.properties.id = count ? `${base}-${count}` : base;
		});
	};
}
