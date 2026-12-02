import { vault } from '$lib/server/content';

export const load = () => ({ articles: vault.listArticles(), title: 'Articles — Ben M.' });
