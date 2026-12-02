import { vault } from '$lib/server/content';
import { site } from '$lib/site';

export const prerender = true;

export const GET = () => {
	const urls = [
		{ path: '/' },
		{ path: '/articles' },
		{ path: '/projects' },
		{ path: '/notes' },
		{ path: '/cv' },
		...vault.listArticles().map((a) => ({ path: `/articles/${a.slug}`, lastmod: a.date })),
		...vault.listProjects().map((p) => ({ path: `/projects/${p.slug}` })),
		...vault.listTopics().map((t) => ({ path: `/notes/${t.slug}` })),
		...vault.listStudyNotes().map((n) => ({
			path: `/notes/${n.topicSlug}/${n.slug}`,
			lastmod: n.updated
		}))
	];

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
	.map(
		(u) =>
			`	<url><loc>${site.url}${u.path}</loc>${'lastmod' in u && u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`
	)
	.join('\n')}
</urlset>
`;

	return new Response(xml, { headers: { 'content-type': 'application/xml; charset=utf-8' } });
};
