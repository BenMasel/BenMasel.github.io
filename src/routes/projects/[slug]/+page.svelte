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
		href={resolveRoute('/projects')}
		class="text-xs text-[#383838] hover:text-accent transition-colors tracking-wide"
	>
		← /projects
	</a>
</nav>

<header class="mb-10">
	<h1 class="text-[#e0e0e0] text-xl font-normal leading-snug">
		{data.meta.name}
	</h1>
	{#if data.meta.description}
		<p class="mt-2 text-xs text-dim leading-relaxed">{data.meta.description}</p>
	{/if}
	{#if data.meta.url}
		<a
			href={data.meta.url}
			target="_blank"
			rel="noopener noreferrer"
			class="mt-2 inline-block text-xs text-meta hover:text-accent transition-colors"
		>
			↗ visit
		</a>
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
