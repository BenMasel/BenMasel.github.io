<script lang="ts">
	import { onMount } from 'svelte';
	import { gsap, SplitText } from '$lib/gsap';
	import { markAppReady } from '$lib/loading';

	let { onComplete }: { onComplete?: () => void } = $props();

	let root: HTMLDivElement;
	let counter: HTMLSpanElement;

	onMount(() => {
		const value = { n: 0 };

		const tl = gsap.timeline({
			onComplete: () => onComplete?.()
		});

		tl.to(value, {
			n: 100,
			duration: 1.6,
			ease: 'power2.inOut',
			onUpdate: () => {
				counter.textContent = String(Math.round(value.n)).padStart(3, '0');
			}
		}).call(() => {
			const split = new SplitText(counter, { type: 'chars' });
			tl.to(split.chars, {
				y: -8,
				opacity: 0,
				stagger: 0.02,
				duration: 0.3,
				ease: 'power2.in'
			}).to(
				root,
				{
					opacity: 0,
					duration: 0.5,
					ease: 'power2.inOut',
					onStart: markAppReady
				},
				'<0.1'
			);
		});

		return () => tl.kill();
	});
</script>

<div
	bind:this={root}
	data-intro
	class="fixed inset-0 z-50 flex items-center justify-center bg-white dark:bg-black"
>
	<span bind:this={counter} class="font-mono text-6xl tabular-nums">000</span>
</div>
