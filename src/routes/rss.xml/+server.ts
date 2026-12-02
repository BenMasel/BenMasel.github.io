import { vault } from '$lib/server/content';
import { escapeHtml } from '$lib/server/markdown/escape';
import { site } from '$lib/site';

export const prerender = true;

export const GET = () => {
	const items = vault
		.listArticles()
		.map((a) => {
			const link = `${site.url}/articles/${a.slug}`;
			return `
		<item>
			<title>${escapeHtml(a.title)}</title>
			<link>${link}</link>
			<guid isPermaLink="true">${link}</guid>
			<pubDate>${new Date(`${a.date}T00:00:00Z`).toUTCString()}</pubDate>${
				a.description ? `\n\t\t\t<description>${escapeHtml(a.description)}</description>` : ''
			}
		</item>`;
		})
		.join('');

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
	<channel>
		<title>${escapeHtml(site.name)}</title>
		<link>${site.url}</link>
		<description>${escapeHtml(site.description)}</description>
		<atom:link href="${site.url}/rss.xml" rel="self" type="application/rss+xml" />${items}
	</channel>
</rss>
`;

	return new Response(xml, { headers: { 'content-type': 'application/rss+xml; charset=utf-8' } });
};
