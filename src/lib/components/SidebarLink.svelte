<script lang="ts">
	import { gsap } from '$lib/gsap';
	import { onMount } from 'svelte';
	import { color, colorVar, cssVar, duration, ease } from '$lib/knobs';

	let {
		href,
		text,
		active
	}: {
		href: string;
		text: string;
		active: boolean;
	} = $props();

	let linkEl = $state<HTMLAnchorElement>();
	let barEl = $state<HTMLSpanElement>();
	let initialized = false;

	onMount(() => {
		if (!linkEl || !barEl) return;
		const settled = cssVar(colorVar.settled);
		const inactive = cssVar(colorVar.inactive);
		gsap.set(barEl, { scaleY: active ? 1 : 0 });
		gsap.set(linkEl, { color: active ? settled : inactive });
		initialized = true;
	});

	$effect(() => {
		if (!initialized || !linkEl || !barEl) return;

		const settled = cssVar(colorVar.settled, linkEl);
		const inactive = cssVar(colorVar.inactive, linkEl);

		if (active) {
			gsap
				.timeline()
				.to(barEl, { scaleY: 1, duration: duration.medium, ease: ease.out })
				.to(linkEl, { color: color.active, duration: duration.instant }, '<')
				.to(linkEl, { color: settled, duration: duration.colorSettle, ease: ease.outSoft });
		} else {
			gsap.to(barEl, { scaleY: 0, duration: duration.fast, ease: ease.in });
			gsap.to(linkEl, { color: inactive, duration: duration.medium });
		}
	});

	function handleClick() {
		if (!linkEl || active) return;
		gsap.fromTo(
			linkEl,
			{ x: -4, opacity: 0.3 },
			{ x: 0, opacity: 1, duration: duration.medium, ease: ease.out }
		);
	}
</script>

<a bind:this={linkEl} {href} onclick={handleClick} class="relative text-sm flex items-center pl-3">
	<span bind:this={barEl} class="absolute left-0 top-0 h-full w-px bg-ink origin-top"></span>
	{text}
</a>
