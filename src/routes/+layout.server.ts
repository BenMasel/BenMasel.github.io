import { listArticles, listProjects, listStudyNotes } from '$lib/server/content';

/** Data for the sidebar, which is rendered on every page. */
export const load = () => {
	const articles = listArticles();
	const projects = listProjects();
	return {
		sidebar: {
			articles: { count: articles.length, recent: articles.slice(0, 3).map(({ slug }) => slug) },
			projects: { count: projects.length, recent: projects.slice(0, 3).map(({ slug }) => slug) },
			notes: { count: listStudyNotes().length },
			// Pages are prerendered, so this is the build date.
			builtAt: new Date().toISOString().slice(0, 10)
		}
	};
};
