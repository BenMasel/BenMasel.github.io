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
		href={resolveRoute('/notes')}
		class="text-xs tracking-wide text-[#383838] transition-colors hover:text-accent"
	>
		← /notes
	</a>
</nav>

<header class="mb-10">
	<h1 class="text-2xl font-normal text-fg">{data.meta.name}</h1>
	<p class="mt-1 text-meta">
		{data.meta.count}
		{data.meta.count === 1 ? 'note' : 'notes'}
	</p>
</header>

{#key data.meta.slug}
	{#if data.html.trim()}
		<article class="prose mb-12" use:glossaryTooltips use:demos>
			{@html data.html}
			{#if data.glossary.length}
				<Glossary entries={data.glossary} />
			{/if}
		</article>
	{/if}
{/key}

<div class="border-t border-line">
	{#each data.notes as note (note.slug)}
		<a
			href={resolveRoute('/notes/[topic]/[slug]', { topic: note.topicSlug, slug: note.slug })}
			class="group block border-b border-line py-5 transition-colors hover:border-line-hover"
		>
			<div class="flex items-baseline gap-2">
				<span class="text-xs text-ghost transition-colors select-none group-hover:text-accent">
					›
				</span>
				<h2 class="text-sm text-body transition-colors group-hover:text-ink">{note.title}</h2>
				{#if note.draft}<span class="text-xs text-accent">draft</span>{/if}
			</div>
			{#if note.description}
				<p class="mt-1.5 pl-3.5 text-xs leading-relaxed text-faint">{note.description}</p>
			{/if}
		</a>
	{/each}
</div>
