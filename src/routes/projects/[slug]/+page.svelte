<script lang="ts">
	import { resolveRoute } from '$app/paths';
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
		{data.metadata.name}
	</h1>
	{#if data.metadata.description}
		<p class="mt-2 text-xs text-dim leading-relaxed">{data.metadata.description}</p>
	{/if}
	{#if data.metadata.url}
		<a
			href={data.metadata.url}
			target="_blank"
			rel="noopener noreferrer"
			class="mt-2 inline-block text-xs text-meta hover:text-accent transition-colors"
		>
			↗ visit
		</a>
	{/if}
	<div class="mt-8 border-t border-line"></div>
</header>

<article class="prose">
	<data.component />
</article>
