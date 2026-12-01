import type { Article, ArticleMeta } from '$lib/types';
import type { PageLoad } from './$types';

export const load: PageLoad = () => {
	const modules = import.meta.glob('/content/articles/*.md', { eager: true });

	const articles: Article[] = Object.entries(modules)
		.map(([path, mod]) => {
			const slug = path.split('/').pop()!.replace('.md', '');
			const { title, date, description } = (mod as { metadata: ArticleMeta }).metadata;
			return { slug, title, date: String(date), description };
		})
		.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

	return { articles };
};
