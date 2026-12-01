<script lang="ts">
	import { resolveRoute } from '$app/paths';
	import { demos } from '$lib/actions/demos';
	import { glossaryTooltips } from '$lib/actions/glossaryTooltips';
	import ArticleCard from '$lib/components/ArticleCard.svelte';
	import Glossary from '$lib/components/Glossary.svelte';
	import SkillChips from '$lib/components/SkillChips.svelte';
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
		{#if data.meta.draft}<span class="ml-2 text-xs text-accent">draft</span>{/if}
	</h1>
	{#if data.meta.description}
		<p class="mt-2 text-xs text-dim leading-relaxed">{data.meta.description}</p>
	{/if}
	{#if data.meta.url || data.meta.repo}
		<div class="mt-2 flex gap-4 text-xs">
			{#if data.meta.url}
				<a
					href={data.meta.url}
					target="_blank"
					rel="noopener noreferrer"
					class="text-meta hover:text-accent transition-colors">↗ visit</a
				>
			{/if}
			{#if data.meta.repo}
				<a
					href={data.meta.repo}
					target="_blank"
					rel="noopener noreferrer"
					class="text-meta hover:text-accent transition-colors">↗ source</a
				>
			{/if}
		</div>
	{/if}
	<SkillChips names={data.meta.skills} class="mt-4" />
	{#if data.meta.image}
		<img src={data.meta.image} alt="" class="mt-8 w-full border border-line" />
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

{#if data.articles.length}
	<section class="mt-16">
		<h2 class="text-fg text-sm font-semibold mb-2">Writing about {data.meta.name}</h2>
		<div class="border-t border-line">
			{#each data.articles as article (article.slug)}
				<ArticleCard {...article} />
			{/each}
		</div>
	</section>
{/if}
