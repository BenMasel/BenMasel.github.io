import { vault } from '$lib/server/content';

/** Data for the sidebar, which is rendered on every page. */
export const load = () => {
	const articles = vault.listArticles();
	const projects = vault.listProjects();
	return {
		sidebar: {
			articles: {
				count: articles.length,
				recent: articles.slice(0, 3).map(({ slug, href }) => ({ slug, href }))
			},
			projects: {
				count: projects.length,
				recent: projects.slice(0, 3).map(({ slug, href }) => ({ slug, href }))
			},
			notes: { count: vault.listStudyNotes().length },
			// Pages are prerendered, so this is the build date.
			builtAt: new Date().toISOString().slice(0, 10)
		}
	};
};
