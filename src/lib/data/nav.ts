import type { Pathname } from '$app/types';
import { site } from '$lib/site';

export type NavLink =
	| { text: string; href: Pathname; external?: false }
	| { text: string; href: string; external: true };

export interface NavGroup {
	label: string;
	links: NavLink[];
}

export interface NavConfig {
	primary: { text: string; href: Pathname }[];
	groups: NavGroup[];
}

export const nav: NavConfig = {
	primary: [
		{ text: 'About', href: '/' },
		{ text: 'Articles', href: '/articles' },
		{ text: 'Projects', href: '/projects' }
	],
	groups: [
		{
			label: 'Contact',
			links: site.links.map(({ text, href }) => ({ text, href, external: true as const }))
		}
	]
};
