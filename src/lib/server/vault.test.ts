/// <reference types="bun" />
import { describe, expect, test } from 'bun:test';
import { createVault, type VaultInputs } from './vault';

/** A note: frontmatter fields, then a body. */
const md = (data: Record<string, unknown> = {}, body = '') => {
	const fields = Object.entries(data).map(([k, v]) => `${k}: ${JSON.stringify(v)}`);
	return (fields.length ? `---\n${fields.join('\n')}\n---\n` : '') + body;
};

/** A vault in memory, with harmless defaults for everything not under test. */
const vault = (sources: Record<string, string>, opts: Partial<VaultInputs> = {}) =>
	createVault({
		sources,
		attachments: [],
		demos: [],
		skills: [],
		includeDrafts: false,
		cvOrder: [],
		warn: () => {},
		...opts
	});

const article = (date = '2025-01-01', body = 'Some text.', extra = {}) =>
	md({ date, ...extra }, body);
const credential = (start = '2020-01', body = '', extra = {}) => md({ start, ...extra }, body);

describe('building the vault', () => {
	test('a Credential outside a category folder fails the build', () => {
		expect(() => vault({ 'cv/BEng.md': credential() })).toThrow(/Credential with no category/);
	});

	test('a Study note outside a topic folder fails the build', () => {
		expect(() => vault({ 'notes/Pointers.md': md() })).toThrow(/Study note with no topic/);
	});

	test('two notes with the same name fail the build, whatever their folders', () => {
		expect(() =>
			vault({ 'articles/Rust.md': article(), 'glossary/rust.md': md({}, 'A language.') })
		).toThrow(/both called/);
	});

	test('two notes that become the same URL fail the build', () => {
		expect(() =>
			vault({ 'articles/UART vs SPI.md': article(), 'articles/UART-vs-SPI!.md': article() })
		).toThrow(/both become the URL \/articles\/uart-vs-spi/);
	});

	test('a slug: in frontmatter settles a URL clash', () => {
		const v = vault({
			'articles/UART vs SPI.md': article(),
			'articles/UART-vs-SPI!.md': article('2025-01-01', 'x', { slug: 'other' })
		});
		expect(
			v
				.listArticles()
				.map((a) => a.slug)
				.sort()
		).toEqual(['other', 'uart-vs-spi']);
	});

	test('two Topic folders that slugify alike fail the build', () => {
		expect(() => vault({ 'notes/C/Pointers.md': md(), 'notes/C++/Templates.md': md() })).toThrow(
			/both become the URL \/notes\/c/
		);
	});

	test("a Topic intro's slug: settles a Topic clash and sets the Topic's URL", () => {
		const v = vault({
			'notes/C/Pointers.md': md(),
			'notes/C++/Templates.md': md(),
			'notes/C++/C++.md': md({ slug: 'cpp' })
		});
		expect(v.listTopics().map((t) => t.slug)).toEqual(['c', 'cpp']);
		expect(v.listStudyNotes().find((n) => n.title === 'Templates')?.topicSlug).toBe('cpp');
	});

	test('an Article with no date: fails the build', () => {
		expect(() => vault({ 'articles/Undated.md': md({}, 'x') })).toThrow(/needs a `date:`/);
	});

	test('a Credential with no start: fails the build', () => {
		expect(() => vault({ 'cv/Education/BEng.md': md() })).toThrow(/needs a `start:`/);
	});

	test('a Credential with a malformed start: or end: fails the build', () => {
		expect(() => vault({ 'cv/Education/BEng.md': credential('Sep 2022') })).toThrow(
			/`start:` expected a year and month/
		);
		expect(() =>
			vault({ 'cv/Education/BEng.md': credential('2022-09', '', { end: '2022-13' }) })
		).toThrow(/`end:` expected a year and month/);
	});

	test('templates are ignored', () => {
		const v = vault({ 'templates/Article.md': md({}, '{{title}}'), 'articles/Real.md': article() });
		expect(v.listArticles().map((a) => a.title)).toEqual(['Real']);
	});
});

describe('drafts', () => {
	const sources = {
		'articles/Published.md': article('2025-01-01'),
		'articles/Draft.md': md({ draft: true }, 'Unfinished.')
	};

	test('are left out unless drafts are included', () => {
		expect(
			vault(sources)
				.listArticles()
				.map((a) => a.title)
		).toEqual(['Published']);
	});

	test('when included, undated drafts float to the top', () => {
		const articles = vault(sources, { includeDrafts: true }).listArticles();
		expect(articles.map((a) => [a.title, a.date, a.draft])).toEqual([
			['Draft', '', true],
			['Published', '2025-01-01', false]
		]);
	});
});

describe('Articles and Projects', () => {
	test('Articles are newest first', () => {
		const v = vault({
			'articles/Old.md': article('2023-05-01'),
			'articles/New.md': article('2025-02-01'),
			'articles/Mid.md': article('2024-03-01')
		});
		expect(v.listArticles().map((a) => a.title)).toEqual(['New', 'Mid', 'Old']);
	});

	test('a description falls back to the first paragraph, with wikilinks flattened', () => {
		const v = vault({
			'articles/A.md': article('2025-01-01', 'Talks about [[Rust|rust]] and [[C]].')
		});
		expect(v.listArticles()[0].description).toBe('Talks about rust and C.');
	});

	test('Projects are featured first, then by name', () => {
		const v = vault({
			'projects/Zed.md': md({ featured: true }),
			'projects/Beta.md': md(),
			'projects/Alpha.md': md()
		});
		expect(v.listProjects().map((p) => p.name)).toEqual(['Zed', 'Alpha', 'Beta']);
	});

	test("an Article's project: links it to the Project both ways", async () => {
		const v = vault({
			'projects/xStendig.md': md({ name: 'xStendig calendar' }),
			'articles/Build log.md': article('2025-01-01', 'x', { project: '[[xStendig]]' })
		});
		expect(v.listArticles()[0].project).toEqual({
			slug: 'xstendig',
			name: 'xStendig calendar',
			href: '/projects/xstendig'
		});
		const project = await v.getProject('xstendig');
		expect(project?.articles.map((a) => a.title)).toEqual(['Build log']);
	});
});

describe('warnings', () => {
	const collect = () => {
		const messages: string[] = [];
		return { messages, warn: (m: string) => void messages.push(m) };
	};

	test('a wikilink to no note', async () => {
		const { messages, warn } = collect();
		await vault(
			{ 'articles/A.md': article('2025-01-01', 'See [[Nowhere]].') },
			{ warn }
		).getArticle('a');
		expect(messages).toEqual(["content/articles/A.md: [[Nowhere]] doesn't match any note."]);
	});

	test('a project: that is not a Project', () => {
		const { messages, warn } = collect();
		vault({ 'articles/A.md': article('2025-01-01', 'x', { project: '[[Ghost]]' }) }, { warn });
		expect(messages).toEqual([
			`content/articles/A.md: project "Ghost" doesn't match a project note.`
		]);
	});

	test('a skill with no logo, but not one with', () => {
		const { messages, warn } = collect();
		vault({ 'projects/P.md': md({ skills: ['[[Rust]]', 'Cobol'] }) }, { warn, skills: ['rust'] });
		expect(messages).toEqual([
			'content/projects/P.md: skill "Cobol" has no content/skills/Cobol/logo.svg, so it won\'t show.'
		]);
	});
});

describe('the CV', () => {
	const titles = (sections: { category: string; credentials: { title: string }[] }[]) =>
		sections.map((s) => [s.category, s.credentials.map((c) => c.title)]);

	test('sections follow cvOrder, then unlisted categories alphabetically, empty ones hidden', async () => {
		const v = vault(
			{
				'cv/Volunteering/Food bank.md': credential(),
				'cv/Awards/Prize.md': credential(),
				'cv/Education/BEng.md': credential()
			},
			{ cvOrder: ['Education', 'Leadership'] }
		);
		const { sections } = await v.getCv();
		expect(titles(sections)).toEqual([
			['Education', ['BEng']],
			['Awards', ['Prize']],
			['Volunteering', ['Food bank']]
		]);
	});

	test('Credentials within a section are newest first by start', async () => {
		const v = vault({
			'cv/Education/GCSEs.md': credential('2014-09'),
			'cv/Education/BEng.md': credential('2022-09'),
			'cv/Education/A-levels.md': credential('2019-09')
		});
		expect(titles((await v.getCv()).sections)).toEqual([
			['Education', ['BEng', 'A-levels', 'GCSEs']]
		]);
	});

	test('full dates are trimmed to their month', async () => {
		const v = vault({
			'cv/Education/BEng.md': credential('2022-09-14', '', { end: '2026-06-30' })
		});
		const [credential_] = (await v.getCv()).sections[0].credentials;
		expect([credential_.start, credential_.end]).toEqual(['2022-09', '2026-06']);
	});

	test('glossary terms are numbered once, in reading order, across the whole CV', async () => {
		const v = vault(
			{
				'glossary/UART.md': md({}, 'A serial protocol.'),
				'glossary/SPI.md': md({}, 'A faster serial bus.'),
				'cv/Education/BEng.md': credential('2022-09', 'Used [[SPI]] and [[UART]].'),
				'cv/Leadership/Captain.md': credential('2020-01', 'Taught [[UART]].')
			},
			{ cvOrder: ['Education', 'Leadership'] }
		);
		const { glossary } = await v.getCv();
		expect(glossary.map((g) => [g.number, g.term])).toEqual([
			[1, 'SPI'],
			[2, 'UART']
		]);
	});
});

describe('Study notes and Topics', () => {
	test('Topics are alphabetical; a Topic with only an intro is hidden', () => {
		const v = vault({
			'notes/Units/ENG1001.md': md(),
			'notes/Rust/Ownership.md': md(),
			'notes/C/Pointers.md': md(),
			'notes/Zig/Zig.md': md({}, 'Coming soon.')
		});
		expect(v.listTopics().map((t) => t.name)).toEqual(['C', 'Rust', 'Units']);
	});

	test('within a Topic, order: comes first (ascending), then the rest alphabetically', () => {
		const v = vault({
			'notes/Rust/Traits.md': md(),
			'notes/Rust/Lifetimes.md': md({ order: 2 }),
			'notes/Rust/Cargo.md': md(),
			'notes/Rust/Ownership.md': md({ order: 1 })
		});
		expect(v.listStudyNotes().map((n) => n.title)).toEqual([
			'Ownership',
			'Lifetimes',
			'Cargo',
			'Traits'
		]);
	});

	test('a malformed order: or updated: fails the build', () => {
		expect(() => vault({ 'notes/Rust/A.md': md({ order: 'first' }) })).toThrow(/`order:`/);
		expect(() => vault({ 'notes/Rust/A.md': md({ updated: 'Dec 2026' }) })).toThrow(/`updated:`/);
	});

	test("the intro is the Topic's description, not one of its Study notes", async () => {
		const v = vault({
			'notes/Rust/Rust.md': md({}, 'Notes from learning Rust.'),
			'notes/Rust/Ownership.md': md()
		});
		expect(v.listTopics()).toEqual([
			{
				slug: 'rust',
				href: '/notes/rust',
				name: 'Rust',
				description: 'Notes from learning Rust.',
				count: 1
			}
		]);
		const topic = await v.getTopic('rust');
		expect(topic?.html).toContain('Notes from learning Rust.');
		expect(topic?.notes.map((n) => n.title)).toEqual(['Ownership']);
	});

	test('previous and next follow reading order within the Topic', async () => {
		const v = vault({
			'notes/Rust/Ownership.md': md({ order: 1 }),
			'notes/Rust/Lifetimes.md': md({ order: 2 }),
			'notes/Rust/Traits.md': md({ order: 3 }),
			'notes/C/Pointers.md': md()
		});
		const middle = await v.getStudyNote('rust', 'lifetimes');
		expect([middle?.previous?.title, middle?.next?.title]).toEqual(['Ownership', 'Traits']);
		const first = await v.getStudyNote('rust', 'ownership');
		expect([first?.previous, first?.next?.title]).toEqual([undefined, 'Lifetimes']);
		const lone = await v.getStudyNote('c', 'pointers');
		expect([lone?.previous, lone?.next]).toEqual([undefined, undefined]);
	});

	test('a wikilink to a Topic intro goes to the Topic page, once the Topic has a Study note', async () => {
		const link = 'See [[Rust]].';
		const { messages, warn } = (() => {
			const messages: string[] = [];
			return { messages, warn: (m: string) => void messages.push(m) };
		})();

		const empty = vault(
			{ 'articles/A.md': article('2025-01-01', link), 'notes/Rust/Rust.md': md() },
			{ warn }
		);
		expect((await empty.getArticle('a'))?.html).not.toContain('href="/notes/rust"');
		expect(messages).toEqual(["content/articles/A.md: [[Rust]] doesn't match any note."]);

		const full = vault({
			'articles/A.md': article('2025-01-01', link),
			'notes/Rust/Rust.md': md(),
			'notes/Rust/Ownership.md': md()
		});
		expect((await full.getArticle('a'))?.html).toContain('href="/notes/rust"');
	});
});

describe('hrefs', () => {
	/** The href a wikilink to `target` gets, read from a rendered Article. */
	const linkHref = async (sources: Record<string, string>, target: string) => {
		const v = vault({ ...sources, 'articles/Linker.md': article('2000-01-01', `[[${target}]]`) });
		return (await v.getArticle('linker'))?.html.match(/href="([^"]+)"/)?.[1];
	};

	const sources = {
		'articles/UART vs SPI.md': article(),
		'projects/xStendig.md': md(),
		'notes/Rust/Rust.md': md({}, 'Intro.'),
		'notes/Rust/Ownership.md': md()
	};

	test('every summary href is where a wikilink to that note goes', async () => {
		const v = vault(sources);
		const article_ = v.listArticles().find((a) => a.title === 'UART vs SPI')!;
		const [project] = v.listProjects();
		const [topic] = v.listTopics();
		const [note] = v.listStudyNotes();

		expect([article_.href, project.href, topic.href, note.href]).toEqual([
			'/articles/uart-vs-spi',
			'/projects/xstendig',
			'/notes/rust',
			'/notes/rust/ownership'
		]);
		expect(await linkHref(sources, 'UART vs SPI')).toBe(article_.href);
		expect(await linkHref(sources, 'xStendig')).toBe(project.href);
		expect(await linkHref(sources, 'Rust')).toBe(topic.href);
		expect(await linkHref(sources, 'Ownership')).toBe(note.href);
	});

	test('a slug: in frontmatter changes the href', () => {
		const v = vault({ 'articles/UART vs SPI.md': article('2025-01-01', 'x', { slug: 'serial' }) });
		expect(v.listArticles()[0].href).toBe('/articles/serial');
	});

	test("a Topic intro's slug: moves the Topic and its Study notes", async () => {
		const v = vault({ 'notes/C++/C++.md': md({ slug: 'cpp' }), 'notes/C++/Templates.md': md() });
		expect(v.listTopics()[0].href).toBe('/notes/cpp');
		expect(v.listStudyNotes()[0].href).toBe('/notes/cpp/templates');
		expect((await v.getStudyNote('cpp', 'templates'))?.topic.href).toBe('/notes/cpp');
	});

	test("an Article's project and a Study note's neighbours carry their hrefs", async () => {
		const v = vault({
			'projects/xStendig.md': md(),
			'articles/Build log.md': article('2025-01-01', 'x', { project: '[[xStendig]]' }),
			'notes/Rust/Ownership.md': md({ order: 1 }),
			'notes/Rust/Lifetimes.md': md({ order: 2 })
		});
		expect(v.listArticles()[0].project?.href).toBe('/projects/xstendig');
		const first = await v.getStudyNote('rust', 'ownership');
		expect(first?.next?.href).toBe('/notes/rust/lifetimes');
	});
});

describe('lookups', () => {
	const v = vault({
		'about.md': md({}, 'Hello.'),
		'articles/A.md': article(),
		'projects/P.md': md(),
		'notes/Rust/Ownership.md': md()
	});

	test('find what exists', async () => {
		expect((await v.getArticle('a'))?.meta.title).toBe('A');
		expect((await v.getProject('p'))?.meta.name).toBe('P');
		expect((await v.getTopic('rust'))?.meta.name).toBe('Rust');
		expect((await v.getStudyNote('rust', 'ownership'))?.meta.title).toBe('Ownership');
		expect((await v.getPage('About'))?.html).toContain('Hello.');
	});

	test('return undefined for what does not', async () => {
		expect(await v.getArticle('nope')).toBeUndefined();
		expect(await v.getProject('nope')).toBeUndefined();
		expect(await v.getTopic('nope')).toBeUndefined();
		expect(await v.getStudyNote('rust', 'nope')).toBeUndefined();
		expect(await v.getStudyNote('nope', 'ownership')).toBeUndefined();
		expect(await v.getPage('nope')).toBeUndefined();
	});
});
