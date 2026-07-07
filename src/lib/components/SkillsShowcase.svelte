<script lang="ts">
	import { skills } from '$lib/skills';
</script>

<div class="flex flex-wrap gap-1">
	{#each skills as skill (skill.name)}
		<div class="skill-chip" style="--chip-color: {skill.color}">
			<img src={skill.src} alt="" class="h-4 w-4" />
			<span class="capitalize">{skill.name}</span>
		</div>
	{/each}
</div>

<style>
	.skill-chip {
		display: inline-flex;
		align-items: center;
		gap: 0.3em;
		padding: 0.4em 0.85em;
		border-radius: 999px;
		background: color-mix(in srgb, var(--chip-color) 10%, #0e0e0e);
		border: 1px solid color-mix(in srgb, var(--chip-color) 30%, transparent);
		color: color-mix(in srgb, var(--chip-color) 80%, var(--color-fg));
		font-size: 0.7em;
		letter-spacing: 0.01em;
		transition:
			border-color 0.2s ease,
			background-color 0.2s ease;
	}

	.skill-chip:hover {
		cursor: pointer;
		border-color: color-mix(in srgb, var(--chip-color) 55%, transparent);
		background: color-mix(in srgb, var(--chip-color) 16%, #0e0e0e);
	}
</style>
