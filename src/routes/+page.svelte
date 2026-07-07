<script lang="ts">
	import { splitFadeInLines, splitScrubIn } from '$lib/animations';
	import SkillsShowcase from '$lib/components/SkillsShowcase.svelte';
	import Tooltip from '$lib/components/Tooltip.svelte';
</script>

<div class="z-20 min-h-screen flex flex-col justify-between pb-32">
	<h1 use:splitFadeInLines data-speed="1" class="text-4xl tracking-tighter">
		Electrical Engineering and Computer Science student.
	</h1>
</div>

<!-- <br />
<br />
<E2E />
<div class="mt-6">
	<SkillsShowcase />
</div> -->

<!-- <div use:splitScrubIn data-speed="1">
	<h1 class="text-4xl tracking-tighter">I want this to gradually fade/unblur in</h1>
	<h1 class="text-2xl tracking-tighter">same here</h1>
	<h1 class="text-4xl tracking-tighter">I want this to gradually fade/unblur in</h1>
	<h1 class="text-2xl tracking-tighter">same here</h1>
	<h1 class="text-4xl tracking-tighter">I want this to gradually fade/unblur in</h1>
	<h1 class="text-2xl tracking-tighter">same here</h1>
</div> -->
