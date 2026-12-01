<script lang="ts">
	import { resolveRoute } from '$app/paths';
	import type { ProjectSummary } from '$lib/types';

	let { slug, name, description }: ProjectSummary = $props();
</script>

<a
	href={resolveRoute('/projects/[slug]', { slug })}
	class="group block py-5 border-b border-line hover:border-line-hover transition-colors"
>
	<div class="flex items-baseline gap-2">
		<span class="text-ghost text-xs group-hover:text-accent transition-colors select-none">
			›
		</span>
		<h2 class="text-body text-sm group-hover:text-ink transition-colors">{name}</h2>
	</div>
	{#if description}
		<p class="mt-1.5 text-xs text-faint leading-relaxed pl-3.5">{description}</p>
	{/if}
</a>
