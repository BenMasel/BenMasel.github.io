<script lang="ts">
	import { resolveRoute } from '$app/paths';
	import { demos } from '$lib/actions/demos';
	import { glossaryTooltips } from '$lib/actions/glossaryTooltips';
	import Glossary from '$lib/components/Glossary.svelte';
	import 'katex/dist/katex.min.css';
	import '$lib/styles/prose.css';

	let { data } = $props();
</script>

<nav class="mb-12">
	<a
		href={resolveRoute('/articles')}
		class="text-xs text-[#383838] hover:text-accent transition-colors tracking-wide"
	>
		← /articles
	</a>
</nav>

<header class="mb-10">
	<time datetime={data.meta.date} class="text-xs text-[#2e2e2e]">{data.meta.date}</time>
	{#if data.meta.draft}
		<span class="ml-2 text-xs text-accent">draft</span>
	{/if}
	<h1 class="text-[#e0e0e0] text-xl font-normal mt-2 leading-snug">
		{data.meta.title}
	</h1>
	{#if data.meta.description}
		<p class="mt-2 text-xs text-dim leading-relaxed">{data.meta.description}</p>
	{/if}
	{#if data.meta.project}
		<p class="mt-2 text-xs text-meta">
			Part of
			<a
				href={resolveRoute('/projects/[slug]', { slug: data.meta.project.slug })}
				class="hover:text-accent transition-colors">{data.meta.project.name}</a
			>
		</p>
	{/if}
	<div class="mt-8 border-t border-line"></div>
</header>

{#key data.meta.slug}
	<article class="prose" use:glossaryTooltips use:demos>
		{@html data.html}
		{#if data.glossary.length}
			<Glossary entries={data.glossary} />
		{/if}
	</article>
{/key}
