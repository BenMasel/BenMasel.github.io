import { error } from '@sveltejs/kit';
import { vault } from '$lib/server/content';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () =>
	vault.listTopics().map(({ slug }) => ({ topic: slug }));

export const load: PageServerLoad = async ({ params }) => {
	const topic = (await vault.getTopic(params.topic)) ?? error(404, 'Topic not found');
	return {
		...topic,
		title: `${topic.meta.name} — Notes — Ben M.`,
		ogTitle: topic.meta.name,
		description: topic.meta.description
	};
};
