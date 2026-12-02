import { error } from '@sveltejs/kit';
import { vault } from '$lib/server/content';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () =>
	vault.listStudyNotes().map(({ topicSlug, slug }) => ({ topic: topicSlug, slug }));

export const load: PageServerLoad = async ({ params }) => {
	const note =
		(await vault.getStudyNote(params.topic, params.slug)) ?? error(404, 'Study note not found');
	return {
		...note,
		title: `${note.meta.title} — ${note.topic.name} — Ben M.`,
		ogTitle: note.meta.title,
		description: note.meta.description
	};
};
