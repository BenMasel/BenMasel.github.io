import { vault } from '$lib/server/content';

export const load = async () => ({
	...(await vault.getCv()),
	title: 'CV — Ben M.',
	ogTitle: 'CV',
	description: 'Education, leadership, awards and courses.'
});
