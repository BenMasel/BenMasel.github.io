export interface Book {
	id: string;
	title: string;
	author: string;
	coverImage: string;
	purchaseUrl?: string;
	readUrl?: string;
	year?: number;
}

export interface ProjectMeta {
	name: string;
	description: string;
	image: string;
	url?: string;
	skills?: string[]; // Skill slugs
}

export interface Project extends ProjectMeta {
	id: string;
}

export interface ArticleMeta {
	title: string;
	date: string;
	description?: string;
	project?: string;
}

export interface Article extends ArticleMeta {
	slug: string;
}

export interface SkillMeta {
	title: string;
	description?: string;
}

export interface Skill extends SkillMeta {
	slug: string;
}
