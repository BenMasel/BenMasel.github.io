<script lang="ts">
	import { resolveRoute } from '$app/paths';
	import { demos } from '$lib/actions/demos';
	import { glossaryTooltips } from '$lib/actions/glossaryTooltips';
	import Glossary from '$lib/components/Glossary.svelte';
	import 'katex/dist/katex.min.css';
	import '$lib/styles/prose.css';

	let { data } = $props();

	const noteHref = (note: { topicSlug: string; slug: string }) =>
		resolveRoute('/notes/[topic]/[slug]', { topic: note.topicSlug, slug: note.slug });
</script>

<nav class="mb-12">
	<a
		href={resolveRoute('/notes/[topic]', { topic: data.topic.slug })}
		class="text-xs tracking-wide text-[#383838] transition-colors hover:text-accent"
	>
		← /notes/{data.topic.slug}
	</a>
</nav>

<header class="mb-10">
	{#if data.meta.updated}
		<p class="text-xs text-[#2e2e2e]">
			updated <time datetime={data.meta.updated}>{data.meta.updated}</time>
		</p>
	{/if}
	<h1 class="mt-2 text-xl leading-snug font-normal text-[#e0e0e0]">
		{data.meta.title}
		{#if data.meta.draft}<span class="ml-2 text-xs text-accent">draft</span>{/if}
	</h1>
	{#if data.meta.description}
		<p class="mt-2 text-xs leading-relaxed text-dim">{data.meta.description}</p>
	{/if}
	<div class="mt-8 border-t border-line"></div>
</header>

{#key `${data.topic.slug}/${data.meta.slug}`}
	<article class="prose" use:glossaryTooltips use:demos>
		{@html data.html}
		{#if data.glossary.length}
			<Glossary entries={data.glossary} />
		{/if}
	</article>
{/key}

{#if data.previous || data.next}
	<nav class="mt-16 flex justify-between gap-4 border-t border-line pt-5 text-xs">
		{#if data.previous}
			<a href={noteHref(data.previous)} class="text-meta transition-colors hover:text-accent">
				← {data.previous.title}
			</a>
		{:else}
			<span></span>
		{/if}
		{#if data.next}
			<a
				href={noteHref(data.next)}
				class="text-right text-meta transition-colors hover:text-accent"
			>
				{data.next.title} →
			</a>
		{/if}
	</nav>
{/if}
