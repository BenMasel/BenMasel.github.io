<script lang="ts">
	import { resolveRoute } from '$app/paths';
	import { glossaryTooltips } from '$lib/actions/glossaryTooltips';
	import { splitFadeInLines } from '$lib/animations';
	import ArticleCard from '$lib/components/ArticleCard.svelte';
	import ProjectCard from '$lib/components/ProjectCard.svelte';
	import SkillsShowcase from '$lib/components/SkillsShowcase.svelte';
	import '$lib/styles/prose.css';

	let { data } = $props();
</script>

<div class="z-20 min-h-[70vh] flex flex-col justify-between pb-16">
	<h1 use:splitFadeInLines data-speed="1" class="text-4xl tracking-tighter">
		Electrical Engineering and Computer Science student.
	</h1>
</div>

{#if data.about?.html.trim()}
	<section class="prose mb-16" use:glossaryTooltips>
		{@html data.about.html}
	</section>
{/if}

{#if data.articles.length}
	<section class="mb-16">
		<div class="flex items-baseline justify-between mb-2">
			<h2 class="text-fg text-sm font-semibold">Recent writing</h2>
			<a href={resolveRoute('/articles')} class="text-xs text-dim hover:text-accent transition-colors">
				all articles →
			</a>
		</div>
		<div class="border-t border-line">
			{#each data.articles as article (article.slug)}
				<ArticleCard {...article} />
			{/each}
		</div>
	</section>
{/if}

{#if data.projects.length}
	<section class="mb-16">
		<div class="flex items-baseline justify-between mb-2">
			<h2 class="text-fg text-sm font-semibold">Projects</h2>
			<a href={resolveRoute('/projects')} class="text-xs text-dim hover:text-accent transition-colors">
				all projects →
			</a>
		</div>
		<div class="border-t border-line">
			{#each data.projects as project (project.slug)}
				<ProjectCard {...project} />
			{/each}
		</div>
	</section>
{/if}

<section class="mb-16">
	<h2 class="text-fg text-sm font-semibold mb-4">Tools I use</h2>
	<SkillsShowcase />
</section>
