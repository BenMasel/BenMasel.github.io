<script lang="ts">
	import { resolveRoute } from '$app/paths';
	import { glossaryTooltips } from '$lib/actions/glossaryTooltips';
	import { heroNavSequence, splitFadeInLines } from '$lib/animations';
	import GradientASCII from '$lib/components/GradientASCII.svelte';
	import ArticleCard from '$lib/components/ArticleCard.svelte';
	import ProjectCard from '$lib/components/ProjectCard.svelte';
	import SkillsShowcase from '$lib/components/SkillsShowcase.svelte';
	import '$lib/styles/prose.css';

	let { data } = $props();
</script>

<!--
	Full-bleed hero, positioned against #smooth-content rather than <main> so it
	spans the whole viewport (main is offset right for the sidebar). It scrolls
	away with the page and, as it does, slides the sidebar in.
-->
<section
	use:heroNavSequence
	class="absolute inset-x-0 top-0 isolate flex h-svh items-center justify-center px-8"
>
	<div class="pointer-events-none absolute inset-0 -z-10">
		<GradientASCII
			colors={['#1e3fd8', '#f6f8ff', '#a5d8ff', '#38bdf8']}
			shape="horizon"
			characters=" =+xX0S8#@"
			cellSize={18}
			density={0.8}
		/>
	</div>
	<h1
		use:splitFadeInLines
		data-speed="1"
		class="max-w-[22ch] text-center text-4xl tracking-tighter text-balance text-ink"
	>
		Electrical Engineering and Computer Science student.
	</h1>
</section>

<!-- Holds the hero's space in <main>'s flow (main already has 4rem of top padding). -->
<div class="mb-24 h-[calc(100svh-4rem)]" aria-hidden="true"></div>

{#if data.about?.html.trim()}
	<section class="prose mb-16" use:glossaryTooltips>
		{@html data.about.html}
	</section>
{/if}

{#if data.articles.length}
	<section class="mb-16">
		<div class="flex items-baseline justify-between mb-2">
			<h2 class="text-fg text-sm font-semibold">Recent writing</h2>
			<a
				href={resolveRoute('/articles')}
				class="text-xs text-dim hover:text-accent transition-colors"
			>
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
			<a
				href={resolveRoute('/projects')}
				class="text-xs text-dim hover:text-accent transition-colors"
			>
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
