import { listProjects } from '$lib/server/content';

export const load = () => ({ projects: listProjects(), title: 'Projects — Ben M.' });
