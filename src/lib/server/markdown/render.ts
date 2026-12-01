import rehypeRaw from 'rehype-raw';
import rehypeStringify from 'rehype-stringify';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';
import { remarkWikilinks, type GlossaryUse, type WikilinkOptions } from './wikilinks';

export type { GlossaryUse };

export interface Rendered {
	html: string;
	glossary: GlossaryUse[];
}

/** Obsidian `%% comments %%` never reach the page. */
export function stripComments(markdown: string) {
	return markdown.replace(/%%[\s\S]*?%%/g, '');
}

export async function renderMarkdown(
	markdown: string,
	links: Omit<WikilinkOptions, 'glossary'>
): Promise<Rendered> {
	const glossary: GlossaryUse[] = [];

	const file = await unified()
		.use(remarkParse)
		.use(remarkGfm)
		.use(remarkWikilinks, { ...links, glossary })
		.use(remarkRehype, { allowDangerousHtml: true })
		.use(rehypeRaw)
		.use(rehypeStringify)
		.process(stripComments(markdown));

	return { html: String(file), glossary };
}
