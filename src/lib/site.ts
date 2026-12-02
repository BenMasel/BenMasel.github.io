/** Site-wide metadata used for <head> tags, the RSS feed and the sitemap. */
export const site = {
	url: 'https://benmasel.github.io',
	name: 'Ben Masel',
	description: 'Learning to build hardware, software, and the bits in between.',
	/** External profiles, shown in the hero, sidebar and footer. */
	links: [
		{ text: 'GitHub', href: 'https://github.com/benmasel' },
		{ text: 'LinkedIn', href: 'https://www.linkedin.com/in/ben-masel' }
	]
} as const;
