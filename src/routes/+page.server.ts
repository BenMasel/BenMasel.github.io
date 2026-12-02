import { vault } from '$lib/server/content';

export const load = async () => ({
	about: await vault.getPage('about'),
	articles: vault.listArticles().slice(0, 3),
	projects: vault.listProjects().filter((p) => p.featured)
});
