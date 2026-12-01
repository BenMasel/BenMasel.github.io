<script lang="ts">
	import ProjectCard from '$lib/components/ProjectCard.svelte';

	let { data } = $props();
</script>

<header class="mb-10">
	<h1 class="text-fg text-2xl font-normal">Projects</h1>
	<p class="text-meta mt-1">{data.projects.length} entries</p>
</header>

<div class="border-t border-line">
	{#each data.projects as project (project.slug)}
		<ProjectCard {...project} />
	{/each}
</div>
