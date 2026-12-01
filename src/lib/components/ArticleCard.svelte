<script lang="ts">
	import { resolveRoute } from '$app/paths';
	import type { ArticleSummary } from '$lib/types';

	let { title, date, slug, description, draft }: ArticleSummary = $props();
</script>

<a
	href={resolveRoute('/articles/[slug]', { slug })}
	class="group block py-5 border-b border-line hover:border-line-hover transition-colors"
>
	<time datetime={date} class="text-[#333] text-xs">{date}</time>
	{#if draft}<span class="ml-2 text-xs text-accent">draft</span>{/if}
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
