import { getStudyNote, listStudyNotes } from '$lib/server/content';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () =>
	listStudyNotes().map(({ topicSlug, slug }) => ({ topic: topicSlug, slug }));

export const load: PageServerLoad = async ({ params }) => {
	const note = await getStudyNote(params.topic, params.slug);
	return {
		...note,
		title: `${note.meta.title} — ${note.topic.name} — Ben M.`,
		ogTitle: note.meta.title,
		description: note.meta.description
	};
};
