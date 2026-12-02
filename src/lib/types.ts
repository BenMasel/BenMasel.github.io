export interface ArticleSummary {
	slug: string;
	/** The note's page, e.g. `/articles/uart-vs-spi`. Built by the Vault, like wikilinks. */
	href: string;
	title: string;
	/** YYYY-MM-DD; empty only for undated drafts in dev. */
	date: string;
	description?: string;
	draft: boolean;
	project?: { slug: string; name: string; href: string };
}

export interface ProjectSummary {
	slug: string;
	/** The note's page, e.g. `/articles/uart-vs-spi`. Built by the Vault, like wikilinks. */
	href: string;
	name: string;
	description?: string;
	url?: string;
	repo?: string;
	image?: string;
	/** Names matching folders in `content/skills/`. */
	skills: string[];
	featured: boolean;
	draft: boolean;
}

/** One entry on the CV; see GLOSSARY.md. */
export interface Credential {
	slug: string;
	title: string;
	/** The note's folder under `content/cv/`, used verbatim as its section heading. */
	category: string;
	org?: string;
	/** YYYY-MM. */
	start: string;
	/** YYYY-MM; absent means "Present". */
	end?: string;
	description?: string;
	url?: string;
	/** Names matching folders in `content/skills/`. */
	skills: string[];
	draft: boolean;
	/** The note body, rendered. Often empty. */
	html: string;
}

/** One page in /notes; see GLOSSARY.md. */
export interface StudyNoteSummary {
	slug: string;
	/** The note's page, e.g. `/articles/uart-vs-spi`. Built by the Vault, like wikilinks. */
	href: string;
	title: string;
	/** The note's folder under `content/notes/`, verbatim. */
	topic: string;
	topicSlug: string;
	description?: string;
	/** Reading order within the topic; unordered notes follow alphabetically. */
	order?: number;
	/** YYYY-MM-DD. */
	updated?: string;
	draft: boolean;
}

export interface TopicSummary {
	slug: string;
	/** The Topic's page, e.g. `/notes/rust`. */
	href: string;
	/** The folder name under `content/notes/`, verbatim. */
	name: string;
	/** From the topic's intro note, if it has one. */
	description?: string;
	/** Number of Study notes, not counting the intro. */
	count: number;
}

export interface GlossaryEntry {
	number: number;
	term: string;
	definition: string;
}
