export interface NavLink {
	text: string;
	href: string;
	external?: boolean;
}

export interface NavGroup {
	label: string;
	links: NavLink[];
}

export interface NavConfig {
	primary: NavLink[];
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
			links: [
				{ text: 'LinkedIn', href: 'https://www.linkedin.com/in/ben-masel', external: true },
				{ text: 'GitHub', href: 'https://github.com/benmasel', external: true }
			]
		}
	]
};
