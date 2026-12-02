import type { Pathname } from '$app/types';
import { site } from '$lib/site';

export interface NavEntry {
	href: Pathname;
	/** Shown in the sidebar tree, e.g. `about.md` or `articles/`. */
	file: string;
	/** Which sidebar listing's count shows beside this entry. */
	listing?: 'articles' | 'projects' | 'notes';
	/** Whether the listing's recent entries expand beneath this entry while it's active. */
	expand?: boolean;
}

export interface ContactLink {
	text: string;
	href: string;
	/** Two-character label for the sidebar's link grid. */
	glyph: string;
}

const glyphs: Record<string, string> = { GitHub: 'gh', LinkedIn: 'in' };

export const nav = {
	primary: [
		{ href: '/', file: 'about.md' },
		{ href: '/articles', file: 'articles/', listing: 'articles', expand: true },
		{ href: '/projects', file: 'projects/', listing: 'projects', expand: true },
		{ href: '/notes', file: 'notes/', listing: 'notes' },
		{ href: '/cv', file: 'cv/' }
	] satisfies NavEntry[],
	contact: [
		...site.links.map(({ text, href }) => ({
			text,
			href,
			glyph: glyphs[text] ?? text.slice(0, 2).toLowerCase()
		})),
		{ text: 'RSS', href: '/rss.xml', glyph: 'rs' }
	] satisfies ContactLink[]
};
