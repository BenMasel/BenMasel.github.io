import { getProject, listProjects } from '$lib/server/content';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () => listProjects().map(({ slug }) => ({ slug }));

export const load: PageServerLoad = async ({ params }) => {
	const project = await getProject(params.slug);
	return {
		...project,
		title: `${project.meta.name} — Ben M.`,
		ogTitle: project.meta.name,
		description: project.meta.description
	};
};
