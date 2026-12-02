import fs from 'node:fs';
import path from 'node:path';
import { error } from '@sveltejs/kit';
import { dev } from '$app/environment';
import { toString } from 'mdast-util-to-string';
import remarkParse from 'remark-parse';
import { unified } from 'unified';
import { parse as parseYaml } from 'yaml';
import { groupCredentials, parseYearMonth, type CvSection } from '$lib/cv';
import { groupTopics, neighbours } from '$lib/notes';
import { site } from '$lib/site';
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
 * Everything the site knows about `content/` (the Obsidian vault) lives here.
 * Notes are read as raw strings at build time, so nothing in them is ever
 * compiled as code.
 */

const VAULT = '/content/';
const ATTACHMENTS_DIR = path.resolve('content/attachments');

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

interface KindSpec {
	/** Top-level vault folder holding this kind; absent for the catch-all `page`. */
	folder?: string;
	/** Where `[[wikilinks]]` to this kind go. No href means the link isn't a page link. */
	href?: (note: NoteRef) => string | undefined;
	/**
	 * Notes must sit in a subfolder, which becomes their `group`. The strings
	 * finish the build error for a note that doesn't.
	 */
	grouped?: { noun: string; example: string };
}

/*
 * Every kind of note, keyed by kind. Adding a kind is a row here plus its
 * routes. Hrefs must be unique across all notes (checked below).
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
		href: (n) =>
			!isIntro(n)
				? `/notes/${topicSlug(n.group!)}/${n.slug}`
				: hasStudyNotes(n.group!)
					? `/notes/${topicSlug(n.group!)}`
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

const sources = import.meta.glob('/content/**/*.md', {
	query: '?raw',
	import: 'default',
	eager: true
}) as Record<string, string>;

const KIND_BY_FOLDER = new Map(
	Object.entries(KINDS as Record<Kind, KindSpec>).flatMap(([kind, spec]) =>
		spec.folder ? [[spec.folder, kind as Kind]] : []
	)
);

function parseNote(fullPath: string, raw: string): Note | undefined {
	const file = fullPath.slice(VAULT.length);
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

export function slugify(name: string) {
	return name
		.normalize('NFKD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '');
}

function isDraft(note: Note) {
	return note.data.draft === true;
}

/** Drafts exist in dev (so you can preview them) and nowhere in production. */
const notes: Note[] = Object.entries(sources)
	.map(([p, raw]) => parseNote(p, raw))
	.filter((n): n is Note => !!n && (dev || !isDraft(n)));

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

function hrefFor(note: Note): string | undefined {
	return (KINDS[note.kind] as KindSpec).href?.(note);
}

{
	const seen = new Map<string, Note>();
	for (const note of notes) {
		const href = hrefFor(note);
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

/* ── attachments ─────────────────────────────────────────────────────── */

const IMAGE_EXT = /\.(png|jpe?g|gif|webp|avif|svg)$/i;

/** Vault-relative paths under `content/attachments/`, e.g. `diagram.png`. */
export const attachments: string[] = fs.existsSync(ATTACHMENTS_DIR)
	? (fs.readdirSync(ATTACHMENTS_DIR, { recursive: true }) as string[])
			.map((p) => p.split(path.sep).join('/'))
			.filter((p) => !p.split('/').some((part) => part.startsWith('.')))
			.filter((p) => fs.statSync(path.join(ATTACHMENTS_DIR, p)).isFile())
	: [];

const attachmentByName = new Map(attachments.map((p) => [path.basename(p).toLowerCase(), p]));

export function attachmentHref(file: string) {
	return '/attachments/' + file.split('/').map(encodeURIComponent).join('/');
}

export function readAttachment(file: string) {
	const full = path.resolve(ATTACHMENTS_DIR, file);
	if (!full.startsWith(ATTACHMENTS_DIR + path.sep) || !fs.existsSync(full)) return undefined;
	return fs.readFileSync(full);
}

/* ── link resolution ─────────────────────────────────────────────────── */

/** `[[Some Note]]` or `"[[Some Note]]"` in frontmatter → `Some Note`. */
function unwrapLink(value: unknown): string | undefined {
	if (typeof value !== 'string' || !value.trim()) return undefined;
	const m = value.trim().match(/^\[\[([^\]|#]+)(?:[#|][^\]]*)?\]\]$/);
	return (m ? m[1] : value).trim();
}

function noteFor(target: string) {
	return byName.get(path.basename(target, '.md').toLowerCase());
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

	const href = hrefFor(note);
	return href ? { kind: 'page', href } : undefined;
}

/** Component names in src/lib/demos/, e.g. `UartTiming`. */
const demos = Object.keys(import.meta.glob('/src/lib/demos/*.svelte')).map((p) =>
	path.basename(p, '.svelte')
);

async function render(note: Note, glossary?: GlossaryUse[]): Promise<Rendered> {
	return renderMarkdown(note.body, {
		links: {
			resolve,
			onUnresolved: (target) => {
				if (dev)
					console.warn(`[content] content/${note.file}: [[${target}]] doesn't match any note.`);
			}
		},
		demos: { available: demos, file: `content/${note.file}` },
		glossary
	});
}

/* ── plain-text helpers ──────────────────────────────────────────────── */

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

/* ── glossary ────────────────────────────────────────────────────────── */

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

/* ── articles ────────────────────────────────────────────────────────── */

function articleSummary(note: Note): ArticleSummary {
	const projectNote = (() => {
		const target = unwrapLink(note.data.project);
		if (!target) return undefined;
		const p = noteFor(target);
		if (!p || p.kind !== 'project') {
			if (dev)
				console.warn(
					`[content] content/${note.file}: project "${target}" doesn't match a project note.`
				);
			return undefined;
		}
		return p;
	})();

	return {
		slug: note.slug,
		title: str(note.data.title) ?? note.name,
		date: dateOf(note),
		description: descriptionOf(note),
		draft: isDraft(note),
		project: projectNote
			? { slug: projectNote.slug, name: str(projectNote.data.name) ?? projectNote.name }
			: undefined
	};
}

const articleNotes = () => notes.filter((n) => n.kind === 'article');

/** Newest first; undated drafts float to the top in dev. */
export function listArticles(): ArticleSummary[] {
	return articleNotes()
		.map(articleSummary)
		.sort((a, b) => (b.date || '9999').localeCompare(a.date || '9999'));
}

export async function getArticle(slug: string) {
	const note = articleNotes().find((n) => n.slug === slug);
	if (!note) error(404, 'Article not found');
	return { meta: articleSummary(note), ...(await render(note)) };
}

/* ── projects ────────────────────────────────────────────────────────── */

function projectImage(value: unknown): string | undefined {
	const target = unwrapLink(value);
	if (!target) return undefined;
	if (/^https?:\/\//.test(target)) return target;
	const attachment = attachmentByName.get(path.basename(target).toLowerCase());
	return attachment ? attachmentHref(attachment) : undefined;
}

/** Folder names in content/skills/, lowercased. */
const skillNames = new Set(
	Object.keys(import.meta.glob('/content/skills/*/logo.svg')).map((p) =>
		p.split('/').at(-2)!.toLowerCase()
	)
);

/** A note's `skills:` frontmatter, warning in dev about any without a logo. */
function skillsOf(note: Note): string[] {
	const skills = Array.isArray(note.data.skills)
		? note.data.skills.map(unwrapLink).filter((s): s is string => !!s)
		: [];
	for (const skill of skills) {
		if (dev && !skillNames.has(skill.toLowerCase())) {
			console.warn(
				`[content] content/${note.file}: skill "${skill}" has no content/skills/${skill}/logo.svg, so it won't show.`
			);
		}
	}
	return skills;
}

function projectSummary(note: Note): ProjectSummary {
	const skills = skillsOf(note);

	return {
		slug: note.slug,
		name: str(note.data.name) ?? note.name,
		description: descriptionOf(note),
		url: str(note.data.url),
		repo: str(note.data.repo),
		image: projectImage(note.data.image),
		skills,
		featured: note.data.featured === true,
		draft: isDraft(note)
	};
}

const projectNotes = () => notes.filter((n) => n.kind === 'project');

export function listProjects(): ProjectSummary[] {
	return projectNotes()
		.map(projectSummary)
		.sort((a, b) => Number(b.featured) - Number(a.featured) || a.name.localeCompare(b.name));
}

export async function getProject(slug: string) {
	const note = projectNotes().find((n) => n.slug === slug);
	if (!note) error(404, 'Project not found');
	const meta = projectSummary(note);
	const articles = listArticles().filter((a) => a.project?.slug === meta.slug);
	return { meta, articles, ...(await render(note)) };
}

/* ── CV ──────────────────────────────────────────────────────────────── */

function yearMonth(note: Note, field: 'start' | 'end'): string | undefined {
	try {
		return parseYearMonth(note.data[field]);
	} catch (e) {
		throw new Error(`content/${note.file}: \`${field}:\` ${(e as Error).message}.`);
	}
}

function credentialMeta(note: Note): Omit<Credential, 'html'> {
	const start = yearMonth(note, 'start');
	if (!start) {
		throw new Error(
			`content/${note.file} needs a \`start:\` (YYYY-MM) in its frontmatter. The Credential template has it.`
		);
	}
	return {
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
}

/**
 * Every Credential, grouped into CV sections (see `groupCredentials`), with
 * bodies rendered. Bodies share one glossary, rendered in page order, so terms
 * are numbered once and in reading order.
 */
export async function getCv(): Promise<{
	sections: CvSection<Credential>[];
	glossary: GlossaryUse[];
}> {
	const entries = notes
		.filter((n) => n.kind === 'credential')
		.map((note) => ({ note, ...credentialMeta(note) }));

	const glossary: GlossaryUse[] = [];
	const sections: CvSection<Credential>[] = [];
	for (const section of groupCredentials(entries, site.cvOrder)) {
		const credentials: Credential[] = [];
		for (const { note, ...meta } of section.credentials) {
			credentials.push({ ...meta, html: (await render(note, glossary)).html });
		}
		sections.push({ category: section.category, credentials });
	}
	return { sections, glossary };
}

/* ── Study notes ─────────────────────────────────────────────────────── */

/** A note named after its topic folder, e.g. `notes/Rust/Rust.md`. */
function isIntro(note: NoteRef) {
	return note.name === note.group;
}

function introOf(topic: string): Note | undefined {
	return notes.find((n) => n.kind === 'studyNote' && n.group === topic && isIntro(n));
}

function hasStudyNotes(topic: string): boolean {
	return notes.some((n) => n.kind === 'studyNote' && n.group === topic && !isIntro(n));
}

/** `slugify(folder)`, unless the topic's intro sets a `slug:` (e.g. for `C++` next to `C`). */
function topicSlug(topic: string): string {
	return introOf(topic)?.slug ?? slugify(topic);
}

const topicNames = [...new Set(notes.filter((n) => n.kind === 'studyNote').map((n) => n.group!))];

{
	const seen = new Map<string, string>();
	for (const topic of topicNames) {
		const slug = topicSlug(topic);
		const clash = seen.get(slug);
		if (clash) {
			throw new Error(
				`The topic folders content/notes/${clash}/ and content/notes/${topic}/ both become the URL /notes/${slug}. Rename one, or give one an intro note (${topic}.md) with a \`slug:\`.`
			);
		}
		seen.set(slug, topic);
	}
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

function studyNoteSummary(note: Note): StudyNoteSummary {
	return {
		slug: note.slug,
		title: note.name,
		topic: note.group!,
		topicSlug: topicSlug(note.group!),
		description: descriptionOf(note) || undefined,
		order: orderOf(note),
		updated: updatedOf(note),
		draft: isDraft(note)
	};
}

/** Topics alphabetically, each with its Study notes in reading order. See `groupTopics`. */
function topics() {
	const entries = notes
		.filter((n) => n.kind === 'studyNote' && !isIntro(n))
		.map((note) => ({ note, ...studyNoteSummary(note) }));
	return groupTopics(topicNames, entries).map(({ topic, notes: entries }) => {
		const intro = introOf(topic);
		const summary: TopicSummary = {
			slug: topicSlug(topic),
			name: topic,
			description: intro ? descriptionOf(intro) || undefined : undefined,
			count: entries.length
		};
		return { ...summary, intro, notes: entries };
	});
}

const withoutNote = <T extends { note: Note }>({ note: _, ...rest }: T) => rest;

export function listTopics(): TopicSummary[] {
	return topics().map(({ slug, name, description, count }) => ({ slug, name, description, count }));
}

/** Every Study note, topic by topic in reading order. */
export function listStudyNotes(): StudyNoteSummary[] {
	return topics().flatMap((t) => t.notes.map(withoutNote));
}

export async function getTopic(slug: string) {
	const topic = topics().find((t) => t.slug === slug);
	if (!topic) error(404, 'Topic not found');
	const { intro, notes: entries, ...meta } = topic;
	const rendered = intro ? await render(intro) : { html: '', glossary: [] };
	return { meta, notes: entries.map(withoutNote), ...rendered };
}

export async function getStudyNote(topicSlug: string, slug: string) {
	const topic = topics().find((t) => t.slug === topicSlug);
	const index = topic?.notes.findIndex((n) => n.slug === slug) ?? -1;
	if (!topic || index < 0) error(404, 'Study note not found');
	const { note, ...meta } = topic.notes[index];
	const { previous, next } = neighbours(topic.notes.map(withoutNote), index);
	return {
		meta,
		topic: { slug: topic.slug, name: topic.name },
		previous,
		next,
		...(await render(note))
	};
}

/* ── standalone pages (content/about.md) ─────────────────────────────── */

export async function getPage(name: string) {
	const note = notes.find((n) => n.kind === 'page' && n.name.toLowerCase() === name.toLowerCase());
	return note ? render(note) : undefined;
}
