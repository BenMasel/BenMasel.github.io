<script lang="ts">
	import ArticleCard from '$lib/components/ArticleCard.svelte';

	let { data } = $props();
</script>

<header class="mb-10">
	<h1 class="text-fg text-2xl font-normal">Articles</h1>
	<p class="text-meta mt-1">{data.articles.length} entries</p>
</header>

<div class="border-t border-line">
	{#each data.articles as article (article.slug)}
		<ArticleCard {...article} />
	{/each}
</div>
