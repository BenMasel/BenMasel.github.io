import { getCv } from '$lib/server/content';

export const load = async () => ({
	...(await getCv()),
	title: 'CV — Ben M.',
	ogTitle: 'CV',
	description: 'Education, leadership, awards and courses.'
});
