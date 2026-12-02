import { error } from '@sveltejs/kit';
import { vault } from '$lib/server/content';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () => vault.listProjects().map(({ slug }) => ({ slug }));

export const load: PageServerLoad = async ({ params }) => {
	const project = (await vault.getProject(params.slug)) ?? error(404, 'Project not found');
	return {
		...project,
		title: `${project.meta.name} — Ben M.`,
		ogTitle: project.meta.name,
		description: project.meta.description
	};
};
