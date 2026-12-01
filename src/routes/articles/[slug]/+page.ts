import { error } from '@sveltejs/kit';
import type { Component } from 'svelte';
import type { ArticleMeta } from '$lib/types';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params }) => {
	const modules = import.meta.glob('/content/articles/*.md');
	const mod = modules[`/content/articles/${params.slug}.md`];

	if (!mod) error(404, 'Article not found');

	const { default: component, metadata } = (await mod()) as {
		default: Component;
		metadata: ArticleMeta;
	};

	return { component, metadata };
};
