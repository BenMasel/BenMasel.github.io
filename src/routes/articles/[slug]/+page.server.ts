import { getArticle, listArticles } from '$lib/server/content';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () => listArticles().map(({ slug }) => ({ slug }));

export const load: PageServerLoad = async ({ params }) => {
	const article = await getArticle(params.slug);
	return {
		...article,
		title: `${article.meta.title} — Ben M.`,
		ogTitle: article.meta.title,
		description: article.meta.description,
		ogType: 'article',
		publishedTime: article.meta.date || undefined
	};
};
