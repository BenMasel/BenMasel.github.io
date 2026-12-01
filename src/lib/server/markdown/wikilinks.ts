import type { PhrasingContent, Root } from 'mdast';
import { SKIP, visit } from 'unist-util-visit';
import { escapeHtml } from './escape';

export type ResolvedLink =
	| { kind: 'page'; href: string }
	| { kind: 'glossary'; term: string; definition: string }
	| { kind: 'attachment'; href: string; image: boolean };

export interface GlossaryUse {
	number: number;
	term: string;
	definition: string;
}

export interface WikilinkOptions {
	/** Looks up a wikilink target (the part before `#` / `|`). */
	resolve: (target: string) => ResolvedLink | undefined;
	/** Called for targets that don't resolve; they render as plain text. */
	onUnresolved: (target: string) => void;
	/** Filled in with glossary terms in order of first mention. */
	glossary: GlossaryUse[];
}

const WIKILINK = /(!?)\[\[([^[\]]+?)\]\]/g;
const IMAGE_SIZE = /^(\d+)(?:x(\d+))?$/;

export function slugifyHeading(heading: string) {
	return heading
		.toLowerCase()
		.trim()
		.replace(/[^\p{L}\p{N}\s-]/gu, '')
		.replace(/\s+/g, '-');
}

/**
 * Turns Obsidian `[[wikilinks]]` and `![[embeds]]` into links, images and glossary
 * tooltips. The tooltip markup matches the classes styled in `prose.css` and is
 * animated client-side by the `glossaryTooltips` action.
 */
export function remarkWikilinks(options: WikilinkOptions) {
	return (tree: Root) => {
		visit(tree, 'text', (node, index, parent) => {
			if (!parent || index === undefined || parent.type === 'link') return;
			if (!node.value.includes('[[')) return;

			const replacement: PhrasingContent[] = [];
			let last = 0;

			for (const match of node.value.matchAll(WIKILINK)) {
				const [whole, bang, inner] = match;
				if (match.index > last) {
					replacement.push({ type: 'text', value: node.value.slice(last, match.index) });
				}
				replacement.push(toNode(bang === '!', inner, options));
				last = match.index + whole.length;
			}

			if (replacement.length === 0) return;
			if (last < node.value.length) {
				replacement.push({ type: 'text', value: node.value.slice(last) });
			}

			parent.children.splice(index, 1, ...replacement);
			return [SKIP, index + replacement.length];
		});
	};
}

function toNode(embed: boolean, inner: string, options: WikilinkOptions): PhrasingContent {
	const [rawTarget, alias] = splitOnce(inner, '|');
	const [target, heading] = splitOnce(rawTarget, '#');
	const name = target.trim();
	const label = alias?.trim() || heading?.trim() || name;

	const resolved = options.resolve(name);

	if (!resolved) {
		options.onUnresolved(name);
		return { type: 'text', value: label };
	}

	if (resolved.kind === 'attachment') {
		if (embed && resolved.image) {
			const size = alias?.trim().match(IMAGE_SIZE);
			const alt = size ? name : label;
			const dims = size
				? ` width="${size[1]}"${size[2] ? ` height="${size[2]}"` : ''}`
				: '';
			return {
				type: 'html',
				value: `<img src="${escapeHtml(resolved.href)}" alt="${escapeHtml(alt)}"${dims} loading="lazy" />`
			};
		}
		return { type: 'link', url: resolved.href, children: [{ type: 'text', value: label }] };
	}

	if (resolved.kind === 'glossary') {
		let use = options.glossary.find((g) => g.term === resolved.term);
		if (!use) {
			use = {
				number: options.glossary.length + 1,
				term: resolved.term,
				definition: resolved.definition
			};
			options.glossary.push(use);
		}
		const text = alias?.trim() || resolved.term;
		return {
			type: 'html',
			value:
				`<span class="inline-label" data-glossary-term>` +
				`<span class="term-text">${escapeHtml(text)}</span>` +
				`<sup class="term-number">${use.number}</sup>` +
				`<span class="tooltip-popup" aria-hidden="true">${escapeHtml(use.definition)}</span>` +
				`</span>`
		};
	}

	// Note embeds (`![[Other note]]`) aren't supported; they render as a plain link.
	const href = heading ? `${resolved.href}#${slugifyHeading(heading)}` : resolved.href;
	return { type: 'link', url: href, children: [{ type: 'text', value: label }] };
}

function splitOnce(value: string, separator: string): [string, string | undefined] {
	const i = value.indexOf(separator);
	return i === -1 ? [value, undefined] : [value.slice(0, i), value.slice(i + 1)];
}
