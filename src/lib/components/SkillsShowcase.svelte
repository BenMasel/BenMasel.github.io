<script lang="ts">
	import { skills } from '$lib/skills';
	import SkillChip from './SkillChip.svelte';
</script>

<div class="flex flex-wrap gap-1">
	{#each skills as skill (skill.name)}
		<SkillChip {skill} />
	{/each}
</div>
