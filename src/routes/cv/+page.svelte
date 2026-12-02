<script lang="ts">
	import { demos } from '$lib/actions/demos';
	import { glossaryTooltips } from '$lib/actions/glossaryTooltips';
	import Glossary from '$lib/components/Glossary.svelte';
	import SkillChips from '$lib/components/SkillChips.svelte';
	import { formatCvDates } from '$lib/cv';
	import 'katex/dist/katex.min.css';
	import '$lib/styles/prose.css';

	let { data } = $props();
</script>

<header class="mb-10">
	<h1 class="text-2xl font-normal text-fg">CV</h1>
</header>

<div use:glossaryTooltips use:demos>
	{#each data.sections as section (section.category)}
		<section class="mb-16">
			<h2 class="mb-2 text-sm font-semibold text-fg">{section.category}</h2>
			<div class="border-t border-line">
				{#each section.credentials as credential (credential.slug)}
					<article id={credential.slug} class="scroll-mt-16 border-b border-line py-5">
						<div
							class="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
						>
							<h3 class="text-sm text-body">
								{#if credential.url}
									<a
										href={credential.url}
										target="_blank"
										rel="noopener noreferrer"
										class="transition-colors hover:text-accent">{credential.title} ↗</a
									>
								{:else}
									{credential.title}
								{/if}
								{#if credential.draft}<span class="ml-2 text-xs text-accent">draft</span>{/if}
							</h3>
							<time datetime={credential.start} class="shrink-0 text-xs text-meta">
								{formatCvDates(credential.start, credential.end)}
							</time>
						</div>
						{#if credential.org}
							<p class="mt-0.5 text-xs text-dim">{credential.org}</p>
						{/if}
						{#if credential.description}
							<p class="mt-1.5 text-xs leading-relaxed text-faint">{credential.description}</p>
						{/if}
						{#if credential.html.trim()}
							<div class="prose mt-3">
								{@html credential.html}
							</div>
						{/if}
						<SkillChips names={credential.skills} class="mt-3" />
					</article>
				{/each}
			</div>
		</section>
	{:else}
		<p class="text-xs text-meta">Nothing here yet.</p>
	{/each}

	{#if data.glossary.length}
		<div class="prose">
			<Glossary entries={data.glossary} />
		</div>
	{/if}
</div>
