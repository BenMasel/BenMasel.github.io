<script lang="ts">
	import { resolveRoute } from '$app/paths';
	import '$lib/styles/prose.css';

	let { data } = $props();

	const formatted = $derived(new Date(data.metadata.date).toISOString().split('T')[0]);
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
	<time class="text-xs text-[#2e2e2e]">{formatted}</time>
	<h1 class="text-[#e0e0e0] text-xl font-normal mt-2 leading-snug">
		{data.metadata.title}
	</h1>
	{#if data.metadata.description}
		<p class="mt-2 text-xs text-dim leading-relaxed">{data.metadata.description}</p>
	{/if}
	<div class="mt-8 border-t border-line"></div>
</header>

<article class="prose">
	<data.component />
</article>
