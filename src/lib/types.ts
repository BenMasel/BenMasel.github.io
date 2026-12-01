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

export interface GlossaryEntry {
	number: number;
	term: string;
	definition: string;
}
