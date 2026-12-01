import { getPage, listArticles, listProjects } from '$lib/server/content';

export const load = async () => ({
	about: await getPage('about'),
	articles: listArticles().slice(0, 3),
	projects: listProjects().filter((p) => p.featured)
});
