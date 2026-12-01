import { error } from '@sveltejs/kit';
import type { Component } from 'svelte';
import type { ProjectMeta } from '$lib/types';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params }) => {
	const modules = import.meta.glob('/content/projects/*.md');
	const mod = modules[`/content/projects/${params.slug}.md`];

	if (!mod) error(404, 'Project not found');

	const { default: component, metadata } = (await mod()) as {
		default: Component;
		metadata: ProjectMeta;
	};

	return { component, metadata, title: `${metadata.name} — Ben M.` };
};
