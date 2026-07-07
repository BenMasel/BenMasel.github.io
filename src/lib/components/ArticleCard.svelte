<script lang="ts">
	import { resolveRoute } from '$app/paths';
	import type { Article } from '$lib/types';

	let { title, date, slug, description }: Article = $props();

	const formatted = $derived(new Date(date).toISOString().split('T')[0]);
</script>

<a
	href={resolveRoute('/articles/[slug]', { slug })}
	class="group block py-5 border-b border-line hover:border-line-hover transition-colors"
>
	<time datetime={date} class="text-[#333] text-xs">{formatted}</time>
	<div class="mt-1.5 flex items-baseline gap-2">
		<span class="text-ghost text-xs group-hover:text-accent transition-colors select-none">
			›
		</span>
		<h2 class="text-body text-sm group-hover:text-ink transition-colors">
			{title}
		</h2>
	</div>
	{#if description}
		<p class="mt-1.5 text-xs text-faint leading-relaxed pl-3.5">{description}</p>
	{/if}
</a>
