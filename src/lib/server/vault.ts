import path from 'node:path';
import { toString } from 'mdast-util-to-string';
import remarkParse from 'remark-parse';
import { unified } from 'unified';
import { parse as parseYaml } from 'yaml';
import type {
	ArticleSummary,
	Credential,
	ProjectSummary,
	StudyNoteSummary,
	TopicSummary
} from '$lib/types';
import { renderMarkdown, stripComments, type GlossaryUse, type Rendered } from './markdown/render';
import type { ResolvedLink } from './markdown/wikilinks';

/*
 * The Vault: everything the site knows about the Obsidian vault in `content/`
 * (see GLOSSARY.md), built from plain inputs so tests can hand it a vault in
 * memory. `content.ts` builds the real one.
 *
 * Keep this file loadable by `bun test`: no imports from `$app` or `$lib`
 * (type-only imports are fine) and no `import.meta.glob`. Anything that reads
 * the outside world belongs in `content.ts` and comes in through VaultInputs.
 */

export interface VaultInputs {
	/** Raw Markdown keyed by vault-relative path, e.g. `articles/UART vs SPI.md`. */
	sources: Record<string, string>;
	/** Files under `content/attachments/`, relative to it, e.g. `diagram.png`. */
	attachments: string[];
	/** Component names in `src/lib/demos/`, e.g. `UartTiming`. */
	demos: string[];
	/** Folder names in `content/skills/` that have a logo. */
	skills: string[];
	/** Drafts exist in dev (so you can preview them) and nowhere in production. */
	includeDrafts: boolean;
	/** CV section order; see docs/adr/0001-cv-categories-from-folders.md. */
	cvOrder: readonly string[];
	/** Problems worth fixing that shouldn't fail the build (broken links and so on). */
	warn: (message: string) => void;
}

export interface CvSection<T> {
	category: string;
	credentials: T[];
}

/** What every kind of note shares, and all a `KINDS` row may look at. */
interface NoteRef {
	/** Vault-relative path, e.g. `articles/UART vs SPI.md`. */
	file: string;
	/** Filename without `.md`; what `[[wikilinks]]` refer to. */
	name: string;
	slug: string;
	/** For grouped kinds: the folder beneath the kind's folder, e.g. `Education`. */
	group?: string;
}

/** What an href builder may ask about Topics. */
interface TopicIndex {
	slug(topic: string): string;
	hasStudyNotes(topic: string): boolean;
}

interface KindSpec {
	/** Top-level vault folder holding this kind; absent for the catch-all `page`. */
	folder?: string;
	/** Where `[[wikilinks]]` to this kind go. No href means the link isn't a page link. */
	href?: (note: NoteRef, topics: TopicIndex) => string | undefined;
	/**
	 * Notes must sit in a subfolder, which becomes their `group`. The strings
	 * finish the build error for a note that doesn't.
	 */
	grouped?: { noun: string; example: string };
}

/** A Topic's page; its Study notes sit beneath it. */
const topicHref = (topicSlug: string) => `/notes/${topicSlug}`;

/*
 * Every kind of note, keyed by kind. Adding a kind is a row here plus its
 * routes. Hrefs must be unique across all notes (checked in createVault).
 */
const KINDS = {
	article: { folder: 'articles', href: (n) => `/articles/${n.slug}` },
	project: { folder: 'projects', href: (n) => `/projects/${n.slug}` },
	glossary: { folder: 'glossary' },
	credential: {
		folder: 'cv',
		href: (n) => `/cv#${n.slug}`,
		grouped: { noun: 'Credential with no category', example: 'content/cv/Education/' }
	},
	studyNote: {
		folder: 'notes',
		// A topic intro (`Rust/Rust.md`) stands for its topic page, which only
		// exists once the topic has a Study note.
		href: (n, topics) =>
			!isIntro(n)
				? `${topicHref(topics.slug(n.group!))}/${n.slug}`
				: topics.hasStudyNotes(n.group!)
					? topicHref(topics.slug(n.group!))
					: undefined,
		grouped: { noun: 'Study note with no topic', example: 'content/notes/Rust/' }
	},
	page: { href: (n) => (n.name.toLowerCase() === 'about' ? '/' : undefined) }
} satisfies Record<string, KindSpec>;

type Kind = keyof typeof KINDS;

interface Note extends NoteRef {
	kind: Kind;
	data: Record<string, unknown>;
	body: string;
}

const KIND_BY_FOLDER = new Map(
	Object.entries(KINDS as Record<Kind, KindSpec>).flatMap(([kind, spec]) =>
		spec.folder ? [[spec.folder, kind as Kind]] : []
	)
);

const IMAGE_EXT = /\.(png|jpe?g|gif|webp|avif|svg)$/i;

/* ── pure helpers ────────────────────────────────────────────────────── */

function slugify(name: string) {
	return name
		.normalize('NFKD')
		.replace(/[̀-ͯ]/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '');
}

function parseNote(file: string, raw: string): Note | undefined {
	const [folder, ...rest] = file.split('/');
	if (folder === 'templates') return;

	const kind: Kind = rest.length === 0 ? 'page' : (KIND_BY_FOLDER.get(folder) ?? 'page');
	const name = path.basename(file, '.md');
	const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
	const data = (match && (parseYaml(match[1]) as Record<string, unknown>)) || {};
	const body = match ? raw.slice(match[0].length) : raw;

	const slug = typeof data.slug === 'string' && data.slug ? data.slug : slugify(name);

	let group: string | undefined;
	const grouped = (KINDS[kind] as KindSpec).grouped;
	if (grouped) {
		if (rest.length < 2) {
			throw new Error(
				`content/${file} is a ${grouped.noun}. Move it into a folder such as ${grouped.example}.`
			);
		}
		group = rest[0];
	}
	return { kind, file, name, slug, group, data, body };
}

function isDraft(note: Note) {
	return note.data.draft === true;
}

/** A note named after its topic folder, e.g. `notes/Rust/Rust.md`. */
function isIntro(note: NoteRef) {
	return note.name === note.group;
}

function attachmentHref(file: string) {
	return '/attachments/' + file.split('/').map(encodeURIComponent).join('/');
}

/** `[[Some Note]]` or `"[[Some Note]]"` in frontmatter → `Some Note`. */
function unwrapLink(value: unknown): string | undefined {
	if (typeof value !== 'string' || !value.trim()) return undefined;
	const m = value.trim().match(/^\[\[([^\]|#]+)(?:[#|][^\]]*)?\]\]$/);
	return (m ? m[1] : value).trim();
}

/** Replaces wikilinks with their visible text so summaries read naturally. */
function flattenWikilinks(markdown: string) {
	return markdown
		.replace(/!\[\[[^\]]*\]\]/g, '')
		.replace(/\[\[([^\]|#]+)(?:#([^\]|]*))?(?:\|([^\]]*))?\]\]/g, (_, name, heading, alias) =>
			(alias || heading || name).trim()
		);
}

function firstParagraph(markdown: string): string | undefined {
	const tree = unified()
		.use(remarkParse)
		.parse(flattenWikilinks(stripComments(markdown)));
	const para = tree.children.find((n) => n.type === 'paragraph');
	const text = para ? toString(para).replace(/\s+/g, ' ').trim() : '';
	return text || undefined;
}

function truncate(text: string, max = 160) {
	if (text.length <= max) return text;
	const cut = text.slice(0, max);
	return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:.\s]+$/, '') + '…';
}

function str(value: unknown): string | undefined {
	return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

/** `description:`, falling back to the first paragraph, shortened. */
function descriptionOf(note: Note) {
	return str(note.data.description) ?? truncate(firstParagraph(note.body) ?? '');
}

function dateOf(note: Note): string {
	const raw = note.data.date;
	if (raw instanceof Date) return raw.toISOString().slice(0, 10);
	if (typeof raw === 'string' && /^\d{4}-\d{2}-\d{2}/.test(raw)) return raw.slice(0, 10);
	if (isDraft(note)) return '';
	throw new Error(
		`content/${note.file} needs a \`date:\` (YYYY-MM-DD) in its frontmatter. The Article template fills this in for you.`
	);
}

/**
 * A frontmatter `start:`/`end:` value → `YYYY-MM`, or undefined when blank.
 * Full dates are trimmed to their month. Throws on anything else.
 */
function yearMonth(note: Note, field: 'start' | 'end'): string | undefined {
	const value = note.data[field];
	if (value === undefined || value === null) return undefined;
	if (value instanceof Date) return value.toISOString().slice(0, 7);
	if (typeof value === 'string') {
		const trimmed = value.trim();
		if (!trimmed) return undefined;
		const m = trimmed.match(/^(\d{4})-(\d{2})(?:-\d{2})?$/);
		if (m && Number(m[2]) >= 1 && Number(m[2]) <= 12) return `${m[1]}-${m[2]}`;
	}
	throw new Error(
		`content/${note.file}: \`${field}:\` expected a year and month like 2022-09, got ${JSON.stringify(value)}.`
	);
}

function orderOf(note: Note): number | undefined {
	const raw = note.data.order;
	if (raw === undefined || raw === null || raw === '') return undefined;
	if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
	throw new Error(
		`content/${note.file}: \`order:\` should be a number, got ${JSON.stringify(raw)}.`
	);
}

function updatedOf(note: Note): string | undefined {
	const raw = note.data.updated;
	if (raw === undefined || raw === null || raw === '') return undefined;
	if (raw instanceof Date) return raw.toISOString().slice(0, 10);
	if (typeof raw === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.trim())) return raw.trim();
	throw new Error(
		`content/${note.file}: \`updated:\` should be a date like 2026-12-02, got ${JSON.stringify(raw)}.`
	);
}

/** Reading order within a topic: `order:` ascending first, then the rest by title. */
function byReadingOrder(
	a: { title: string; order?: number },
	b: { title: string; order?: number }
) {
	const ao = a.order ?? Infinity;
	const bo = b.order ?? Infinity;
	return ao === bo ? a.title.localeCompare(b.title) : ao - bo;
}

const withoutNote = <T extends { note: Note }>({ note: _, ...rest }: T) => rest;

/* ── the Vault ───────────────────────────────────────────────────────── */

export type Vault = ReturnType<typeof createVault>;

/**
 * Reads a vault into Articles, Projects, Credentials, Study notes and pages.
 * Everything is indexed up front, so a broken vault (duplicate names or URLs,
 * missing dates, misplaced notes) throws here rather than on some later page.
 */
export function createVault(inputs: VaultInputs) {
	const { warn } = inputs;

	/* ── notes and names ── */

	const notes: Note[] = Object.entries(inputs.sources)
		.map(([file, raw]) => parseNote(file, raw))
		.filter((n): n is Note => !!n && (inputs.includeDrafts || !isDraft(n)));

	const byName = new Map<string, Note>();
	for (const note of notes) {
		const key = note.name.toLowerCase();
		const existing = byName.get(key);
		if (existing) {
			throw new Error(
				`Two notes are both called "${note.name}" (content/${existing.file} and content/${note.file}). Wikilinks need unique note names.`
			);
		}
		byName.set(key, note);
	}

	function noteFor(target: string) {
		return byName.get(path.basename(target, '.md').toLowerCase());
	}

	const ofKind = (kind: Kind) => notes.filter((n) => n.kind === kind);

	/* ── Topics (needed by hrefs, so first) ── */

	const studyNotes = ofKind('studyNote');
	const topicNames = [...new Set(studyNotes.map((n) => n.group!))].sort((a, b) =>
		a.localeCompare(b)
	);
	const introByTopic = new Map(studyNotes.filter(isIntro).map((n) => [n.group!, n]));
	const topicsWithNotes = new Set(studyNotes.filter((n) => !isIntro(n)).map((n) => n.group!));

	/** `slugify(folder)`, unless the topic's intro sets a `slug:` (e.g. for `C++` next to `C`). */
	const topicIndex: TopicIndex = {
		slug: (topic) => introByTopic.get(topic)?.slug ?? slugify(topic),
		hasStudyNotes: (topic) => topicsWithNotes.has(topic)
	};

	{
		const seen = new Map<string, string>();
		for (const topic of topicNames) {
			const slug = topicIndex.slug(topic);
			const clash = seen.get(slug);
			if (clash) {
				throw new Error(
					`The topic folders content/notes/${clash}/ and content/notes/${topic}/ both become the URL /notes/${slug}. Rename one, or give one an intro note (${topic}.md) with a \`slug:\`.`
				);
			}
			seen.set(slug, topic);
		}
	}

	/* ── hrefs ── */

	const hrefs = new Map<Note, string | undefined>(
		notes.map((n) => [n, (KINDS[n.kind] as KindSpec).href?.(n, topicIndex)])
	);

	/** The page a note becomes, for kinds that always have one. */
	const pageHref = (note: Note) => hrefs.get(note)!;

	{
		const seen = new Map<string, Note>();
		for (const [note, href] of hrefs) {
			if (!href) continue;
			const clash = seen.get(href);
			if (clash) {
				throw new Error(
					`content/${clash.file} and content/${note.file} both become the URL ${href}. Rename one, or give one a \`slug:\` in its frontmatter.`
				);
			}
			seen.set(href, note);
		}
	}

	/* ── links and rendering ── */

	const attachmentByName = new Map(
		inputs.attachments.map((p) => [path.basename(p).toLowerCase(), p])
	);

	function glossaryEntry(note: Note) {
		const term = str(note.data.term) ?? note.name;
		const definition = str(note.data.definition) ?? firstParagraph(note.body);
		if (!definition) {
			throw new Error(
				`content/${note.file} is a glossary term with no definition. Write it as the note's first paragraph.`
			);
		}
		return { term, definition };
	}

	function resolve(target: string): ResolvedLink | undefined {
		const attachment = attachmentByName.get(path.basename(target).toLowerCase());
		if (attachment) {
			return {
				kind: 'attachment',
				href: attachmentHref(attachment),
				image: IMAGE_EXT.test(attachment)
			};
		}

		const note = noteFor(target);
		if (!note) return undefined;

		if (note.kind === 'glossary') {
			const g = glossaryEntry(note);
			return { kind: 'glossary', term: g.term, definition: g.definition };
		}

		const href = hrefs.get(note);
		return href ? { kind: 'page', href } : undefined;
	}

	async function render(note: Note, glossary?: GlossaryUse[]): Promise<Rendered> {
		return renderMarkdown(note.body, {
			links: {
				resolve,
				onUnresolved: (target) =>
					warn(`content/${note.file}: [[${target}]] doesn't match any note.`)
			},
			demos: { available: inputs.demos, file: `content/${note.file}` },
			glossary
		});
	}

	/* ── skills ── */

	const skillNames = new Set(inputs.skills.map((s) => s.toLowerCase()));

	/** A note's `skills:` frontmatter, warning about any without a logo. */
	function skillsOf(note: Note): string[] {
		const skills = Array.isArray(note.data.skills)
			? note.data.skills.map(unwrapLink).filter((s): s is string => !!s)
			: [];
		for (const skill of skills) {
			if (!skillNames.has(skill.toLowerCase())) {
				warn(
					`content/${note.file}: skill "${skill}" has no content/skills/${skill}/logo.svg, so it won't show.`
				);
			}
		}
		return skills;
	}

	/* ── projects ── */

	function projectImage(value: unknown): string | undefined {
		const target = unwrapLink(value);
		if (!target) return undefined;
		if (/^https?:\/\//.test(target)) return target;
		const attachment = attachmentByName.get(path.basename(target).toLowerCase());
		return attachment ? attachmentHref(attachment) : undefined;
	}

	const projectNotes = ofKind('project');
	const projectSummaries = new Map<Note, ProjectSummary>(
		projectNotes.map((note) => [
			note,
			{
				slug: note.slug,
				href: pageHref(note),
				name: str(note.data.name) ?? note.name,
				description: descriptionOf(note),
				url: str(note.data.url),
				repo: str(note.data.repo),
				image: projectImage(note.data.image),
				skills: skillsOf(note),
				featured: note.data.featured === true,
				draft: isDraft(note)
			}
		])
	);
	const projects = [...projectSummaries.values()].sort(
		(a, b) => Number(b.featured) - Number(a.featured) || a.name.localeCompare(b.name)
	);

	/* ── articles ── */

	function articleProject(note: Note): ProjectSummary | undefined {
		const target = unwrapLink(note.data.project);
		if (!target) return undefined;
		const p = noteFor(target);
		if (!p || p.kind !== 'project') {
			warn(`content/${note.file}: project "${target}" doesn't match a project note.`);
			return undefined;
		}
		return projectSummaries.get(p);
	}

	const articleNotes = ofKind('article');
	const articleSummaries = new Map<Note, ArticleSummary>(
		articleNotes.map((note) => {
			const project = articleProject(note);
			return [
				note,
				{
					slug: note.slug,
					href: pageHref(note),
					title: str(note.data.title) ?? note.name,
					date: dateOf(note),
					description: descriptionOf(note),
					draft: isDraft(note),
					project: project
						? { slug: project.slug, name: project.name, href: project.href }
						: undefined
				}
			];
		})
	);
	/** Newest first; undated drafts float to the top in dev. */
	const articles = [...articleSummaries.values()].sort((a, b) =>
		(b.date || '9999').localeCompare(a.date || '9999')
	);

	/* ── CV ── */

	const credentials = ofKind('credential').map((note) => {
		const start = yearMonth(note, 'start');
		if (!start) {
			throw new Error(
				`content/${note.file} needs a \`start:\` (YYYY-MM) in its frontmatter. The Credential template has it.`
			);
		}
		const meta: Omit<Credential, 'html'> = {
			slug: note.slug,
			title: note.name,
			category: note.group!,
			org: str(note.data.org),
			start,
			end: yearMonth(note, 'end'),
			description: str(note.data.description),
			url: str(note.data.url),
			skills: skillsOf(note),
			draft: isDraft(note)
		};
		return { note, ...meta };
	});

	/**
	 * Categories in `cvOrder` come first, in that order, then any others
	 * alphabetically; empty categories are dropped. Within a section,
	 * Credentials are newest first by `start`. See ADR 0001.
	 */
	const cvSections = (() => {
		const order = inputs.cvOrder;
		const unlisted = [...new Set(credentials.map((c) => c.category))]
			.filter((category) => !order.includes(category))
			.sort((a, b) => a.localeCompare(b));
		return [...order, ...unlisted]
			.map((category) => ({
				category,
				credentials: credentials
					.filter((c) => c.category === category)
					.sort((a, b) => b.start.localeCompare(a.start))
			}))
			.filter((s) => s.credentials.length);
	})();

	/* ── Study notes ── */

	/**
	 * Topics alphabetically, each with its Study notes in reading order. Topics
	 * with no Study notes (only an intro, say) are dropped. See ADR 0002.
	 */
	const topics = topicNames
		.map((topic) => {
			const intro = introByTopic.get(topic);
			const entries = studyNotes
				.filter((n) => n.group === topic && !isIntro(n))
				.map((note) => {
					const summary: StudyNoteSummary = {
						slug: note.slug,
						href: pageHref(note),
						title: note.name,
						topic,
						topicSlug: topicIndex.slug(topic),
						description: descriptionOf(note) || undefined,
						order: orderOf(note),
						updated: updatedOf(note),
						draft: isDraft(note)
					};
					return { note, ...summary };
				})
				.sort(byReadingOrder);
			const summary: TopicSummary = {
				slug: topicIndex.slug(topic),
				href: topicHref(topicIndex.slug(topic)),
				name: topic,
				description: intro ? descriptionOf(intro) || undefined : undefined,
				count: entries.length
			};
			return { ...summary, intro, notes: entries };
		})
		.filter((t) => t.notes.length);

	const topicSummaries = topics.map(
		({ slug, href, name, description, count }): TopicSummary => ({
			slug,
			href,
			name,
			description,
			count
		})
	);
	const studyNoteSummaries = topics.flatMap((t) => t.notes.map(withoutNote));

	/* ── standalone pages (content/about.md) ── */

	const pages = ofKind('page');

	/* ── the interface ── */

	return {
		/** Newest first; undated drafts float to the top when drafts are included. */
		listArticles: (): ArticleSummary[] => [...articles],

		async getArticle(slug: string) {
			const note = articleNotes.find((n) => n.slug === slug);
			if (!note) return undefined;
			return { meta: articleSummaries.get(note)!, ...(await render(note)) };
		},

		/** Featured first, then by name. */
		listProjects: (): ProjectSummary[] => [...projects],

		async getProject(slug: string) {
			const note = projectNotes.find((n) => n.slug === slug);
			if (!note) return undefined;
			const meta = projectSummaries.get(note)!;
			const related = articles.filter((a) => a.project?.slug === meta.slug);
			return { meta, articles: related, ...(await render(note)) };
		},

		/**
		 * Every Credential, grouped into CV sections, with bodies rendered. Bodies
		 * share one glossary, rendered in page order, so terms are numbered once
		 * and in reading order.
		 */
		async getCv(): Promise<{ sections: CvSection<Credential>[]; glossary: GlossaryUse[] }> {
			const glossary: GlossaryUse[] = [];
			const sections: CvSection<Credential>[] = [];
			for (const section of cvSections) {
				const rendered: Credential[] = [];
				for (const { note, ...meta } of section.credentials) {
					rendered.push({ ...meta, html: (await render(note, glossary)).html });
				}
				sections.push({ category: section.category, credentials: rendered });
			}
			return { sections, glossary };
		},

		listTopics: (): TopicSummary[] => [...topicSummaries],

		/** Every Study note, topic by topic in reading order. */
		listStudyNotes: (): StudyNoteSummary[] => [...studyNoteSummaries],

		async getTopic(slug: string) {
			const topic = topics.find((t) => t.slug === slug);
			if (!topic) return undefined;
			const { intro, notes: entries, ...meta } = topic;
			const rendered = intro ? await render(intro) : { html: '', glossary: [] };
			return { meta, notes: entries.map(withoutNote), ...rendered };
		},

		async getStudyNote(topicSlug: string, slug: string) {
			const topic = topics.find((t) => t.slug === topicSlug);
			const index = topic?.notes.findIndex((n) => n.slug === slug) ?? -1;
			if (!topic || index < 0) return undefined;
			const list = topic.notes.map(withoutNote);
			const { note, ...meta } = topic.notes[index];
			return {
				meta,
				topic: { slug: topic.slug, name: topic.name, href: topic.href },
				previous: index > 0 ? list[index - 1] : undefined,
				next: list[index + 1],
				...(await render(note))
			};
		},

		/** A standalone page at the vault root, by name (e.g. `about`). */
		async getPage(name: string) {
			const note = pages.find((n) => n.name.toLowerCase() === name.toLowerCase());
			return note ? render(note) : undefined;
		}
	};
}
