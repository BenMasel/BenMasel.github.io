import { listArticles } from '$lib/server/content';

export const load = () => ({ articles: listArticles(), title: 'Articles — Ben M.' });
