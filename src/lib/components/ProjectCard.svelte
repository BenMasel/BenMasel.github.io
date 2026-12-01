<script lang="ts">
	import { resolveRoute } from '$app/paths';
	import type { ProjectSummary } from '$lib/types';
	import SkillChips from './SkillChips.svelte';

	let { slug, name, description, image, skills, draft }: ProjectSummary = $props();
</script>

<a
	href={resolveRoute('/projects/[slug]', { slug })}
	class="group flex gap-4 py-5 border-b border-line hover:border-line-hover transition-colors"
>
	<div class="min-w-0 flex-1">
		<div class="flex items-baseline gap-2">
			<span class="text-ghost text-xs group-hover:text-accent transition-colors select-none">
				›
			</span>
			<h2 class="text-body text-sm group-hover:text-ink transition-colors">{name}</h2>
			{#if draft}<span class="text-xs text-accent">draft</span>{/if}
		</div>
		{#if description}
			<p class="mt-1.5 text-xs text-faint leading-relaxed pl-3.5">{description}</p>
		{/if}
		<SkillChips names={skills} class="mt-2 pl-3.5" />
	</div>
	{#if image}
		<img
			src={image}
			alt=""
			loading="lazy"
			class="h-16 w-24 shrink-0 object-cover border border-line opacity-70 group-hover:opacity-100 transition-opacity"
		/>
	{/if}
</a>
