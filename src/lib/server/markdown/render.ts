import rehypeShiki from '@shikijs/rehype';
import rehypeKatex from 'rehype-katex';
import rehypeRaw from 'rehype-raw';
import rehypeStringify from 'rehype-stringify';
import remarkBreaks from 'remark-breaks';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';
import {
	rehypeHeadingIds,
	remarkBlockIds,
	remarkCallouts,
	remarkDemoteHeadings,
	remarkDemos,
	remarkHighlights,
	remarkObsidianInlineMath,
	type DemoOptions
} from './obsidian';
import { remarkWikilinks, type GlossaryUse, type WikilinkOptions } from './wikilinks';

export type { GlossaryUse };

export interface Rendered {
	html: string;
	glossary: GlossaryUse[];
}

export interface RenderOptions {
	links: Omit<WikilinkOptions, 'glossary'>;
	demos: DemoOptions;
	/**
	 * Pass the same array when rendering several notes onto one page, so glossary
	 * terms are numbered once across all of them.
	 */
	glossary?: GlossaryUse[];
}

/** Obsidian `%% comments %%` never reach the page. */
export function stripComments(markdown: string) {
	return markdown.replace(/%%[\s\S]*?%%/g, '');
}

/**
 * Obsidian-flavoured markdown → HTML: GFM (tables, footnotes, task lists),
 * Obsidian line breaks, wikilinks and embeds, callouts, ==highlights==, $math$,
 * Shiki code blocks and ```demo``` component placeholders. Headings shift down
 * one level and `^block-ids` are dropped.
 */
export async function renderMarkdown(markdown: string, options: RenderOptions): Promise<Rendered> {
	const glossary = options.glossary ?? [];

	const file = await unified()
		.use(remarkParse)
		.use(remarkGfm)
		.use(remarkBreaks)
		.use(remarkMath)
		.use(remarkObsidianInlineMath)
		.use(remarkDemos, options.demos)
		.use(remarkWikilinks, { ...options.links, glossary })
		.use(remarkHighlights)
		.use(remarkCallouts)
		.use(remarkBlockIds)
		.use(remarkDemoteHeadings)
		.use(remarkRehype, { allowDangerousHtml: true })
		.use(rehypeRaw)
		.use(rehypeKatex)
		.use(rehypeShiki, { theme: 'vesper', lazy: true, fallbackLanguage: 'text' })
		.use(rehypeHeadingIds)
		.use(rehypeStringify)
		.process(stripComments(markdown));

	return { html: String(file), glossary };
}
