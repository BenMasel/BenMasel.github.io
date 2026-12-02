<script lang="ts">
	import { resolveRoute } from '$app/paths';

	let { data } = $props();
</script>

<header class="mb-10">
	<h1 class="text-2xl font-normal text-fg">Notes</h1>
	<p class="mt-1 text-meta">
		{data.topics.length}
		{data.topics.length === 1 ? 'topic' : 'topics'}
	</p>
</header>

<div class="border-t border-line">
	{#each data.topics as topic (topic.slug)}
		<a
			href={resolveRoute('/notes/[topic]', { topic: topic.slug })}
			class="group block border-b border-line py-5 transition-colors hover:border-line-hover"
		>
			<div class="flex items-baseline gap-2">
				<span class="text-xs text-ghost transition-colors select-none group-hover:text-accent">
					›
				</span>
				<h2 class="text-sm text-body transition-colors group-hover:text-ink">{topic.name}/</h2>
				<span class="ml-auto text-xs text-meta">{topic.count}</span>
			</div>
			{#if topic.description}
				<p class="mt-1.5 pl-3.5 text-xs leading-relaxed text-faint">{topic.description}</p>
			{/if}
		</a>
	{:else}
		<p class="py-5 text-xs text-meta">Nothing here yet.</p>
	{/each}
</div>
