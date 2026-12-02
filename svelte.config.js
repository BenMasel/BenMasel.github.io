import adapter from '@sveltejs/adapter-static';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	compilerOptions: {
		// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
		runes: ({ filename }) => (filename.split(/[/\\]/).includes('node_modules') ? undefined : true)
	},

	kit: {
		// Served from https://benmasel.github.io (repo is the user-site repo), so no base path is needed.
		adapter: adapter({
			fallback: '404.html'
		}),
		prerender: {
			entries: ['*', '/rss.xml', '/sitemap.xml'],
			// A [[Note#Heading]] whose heading was renamed shouldn't block publishing.
			handleMissingId: 'warn',
			// These routes legitimately have nothing to prerender until content/attachments/
			// or content/notes/ has files.
			handleUnseenRoutes: ({ routes, message }) => {
				const mayBeEmpty = ['/attachments/[...file]', '/notes/[topic]', '/notes/[topic]/[slug]'];
				if (routes.some((r) => !mayBeEmpty.includes(r))) throw new Error(message);
			}
		}
	}
};

export default config;
