export interface ArticleSummary {
	slug: string;
	title: string;
	/** YYYY-MM-DD; empty only for undated drafts in dev. */
	date: string;
	description?: string;
	draft: boolean;
	project?: { slug: string; name: string };
}

export interface ProjectSummary {
	slug: string;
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

export interface GlossaryEntry {
	number: number;
	term: string;
	definition: string;
}
