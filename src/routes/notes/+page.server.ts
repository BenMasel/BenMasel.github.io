import { vault } from '$lib/server/content';

export const load = () => ({
	topics: vault.listTopics(),
	title: 'Notes — Ben M.',
	ogTitle: 'Notes',
	description: 'Study notes, unit advice and curated collections, edited as I go.'
});
