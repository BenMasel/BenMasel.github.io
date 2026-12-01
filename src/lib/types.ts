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
