import type { Project, ProjectMeta } from '$lib/types';
import type { PageLoad } from './$types';

export const load: PageLoad = () => {
	const modules = import.meta.glob('/content/projects/*.md', { eager: true });

	const projects: Project[] = Object.entries(modules).map(([path, mod]) => {
		const id = path.split('/').pop()!.replace('.md', '');
		const { name, description, image, url, skills } = (mod as { metadata: ProjectMeta }).metadata;
		return { id, name, description, image, url, skills };
	});

	return { projects };
};
