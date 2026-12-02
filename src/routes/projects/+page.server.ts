import { vault } from '$lib/server/content';

export const load = () => ({ projects: vault.listProjects(), title: 'Projects — Ben M.' });
