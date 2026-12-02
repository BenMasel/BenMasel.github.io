import { error } from '@sveltejs/kit';
import { vault } from '$lib/server/content';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () => vault.listArticles().map(({ slug }) => ({ slug }));

export const load: PageServerLoad = async ({ params }) => {
	const article = (await vault.getArticle(params.slug)) ?? error(404, 'Article not found');
	return {
		...article,
		title: `${article.meta.title} — Ben M.`,
		ogTitle: article.meta.title,
		description: article.meta.description,
		ogType: 'article',
		publishedTime: article.meta.date || undefined
	};
};
