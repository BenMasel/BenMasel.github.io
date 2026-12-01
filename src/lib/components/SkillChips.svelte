<script lang="ts">
	import { findSkill } from '$lib/skills';
	import SkillChip from './SkillChip.svelte';

	let { names, class: className = '' }: { names: string[]; class?: string } = $props();

	const found = $derived(names.map(findSkill).filter((s) => s !== undefined));
</script>

{#if found.length}
	<div class="flex flex-wrap gap-1 {className}">
		{#each found as skill (skill.name)}
			<SkillChip {skill} />
		{/each}
	</div>
{/if}
