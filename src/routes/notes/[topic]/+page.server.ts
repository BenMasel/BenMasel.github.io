import { getTopic, listTopics } from '$lib/server/content';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () => listTopics().map(({ slug }) => ({ topic: slug }));

export const load: PageServerLoad = async ({ params }) => {
	const topic = await getTopic(params.topic);
	return {
		...topic,
		title: `${topic.meta.name} — Notes — Ben M.`,
		ogTitle: topic.meta.name,
		description: topic.meta.description
	};
};
