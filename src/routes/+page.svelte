<script lang="ts">
	import { resolveRoute } from '$app/paths';
	import { glossaryTooltips } from '$lib/actions/glossaryTooltips';
	import { heroIntro, heroNavSequence } from '$lib/animations';
	import { site } from '$lib/site';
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
<section use:heroNavSequence use:heroIntro class="absolute inset-x-0 top-0 isolate h-svh">
	<div class="pointer-events-none absolute inset-0 -z-10">
		<GradientASCII
			colors={['#1e3fd8', '#f6f8ff', '#a5d8ff', '#38bdf8']}
			shape="horizon"
			characters=" =+xX0S8#@"
			cellSize={18}
			density={0.8}
		/>
	</div>
	<!-- Editorial bottom row: name block bottom-left, profile links bottom-right. -->
	<!-- .hero-exit fades out on scroll, before the sidebar arrives (heroNavSequence). -->
	<div data-speed="1" class="absolute inset-x-8 bottom-8 sm:inset-x-12 sm:bottom-12">
		<div class="hero-exit flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
			<div class="flex flex-col gap-3">
				<h1 class="text-5xl leading-[0.9] font-medium tracking-tighter text-ink sm:text-8xl">
					{site.name}
				</h1>
				<p class="hero-sub max-w-[30ch] text-base text-fg/70 sm:text-lg">
					{site.description}
				</p>
			</div>

			<nav
				aria-label="Links"
				class="hero-corner font-mono text-[0.5rem] tracking-wide text-muted uppercase"
			>
				<ul class="flex gap-4">
					{#each site.links as link (link.href)}
						<li>
							<a
								href={link.href}
								target="_blank"
								rel="noopener noreferrer"
								class="transition-colors hover:text-accent"
							>
								{link.text}
							</a>
						</li>
					{/each}
					<li>
						<a href={resolveRoute('/cv')} class="transition-colors hover:text-accent">CV</a>
					</li>
				</ul>
			</nav>
		</div>
	</div>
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
