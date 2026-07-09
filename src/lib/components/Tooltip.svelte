<script lang="ts">
	import { gsap } from '$lib/gsap';
	import { duration, ease, scale } from '$lib/knobs';

	interface Props {
		label: string;
		info: string;
		number?: number;
	}

	let { label, info, number }: Props = $props();

	let tooltipEl = $state<HTMLElement | null>(null);
	let wrapperEl = $state<HTMLElement | null>(null);

	function getPos(e: MouseEvent) {
		const rect = wrapperEl!.getBoundingClientRect();
		return { x: e.clientX - rect.left, y: e.clientY - rect.top };
	}

	function onMouseEnter(e: MouseEvent) {
		if (!tooltipEl || !wrapperEl) return;
		const { x, y } = getPos(e);
		const h = tooltipEl.offsetHeight;
		gsap.killTweensOf(tooltipEl);
		gsap.set(tooltipEl, { x: x + 12, y: y - h + 8, scale: scale.tooltipCollapsed, opacity: 0 });
		gsap.to(tooltipEl, {
			y: y - h - 8,
			scale: 1,
			opacity: 1,
			duration: duration.base,
			ease: ease.outSoft
		});
	}

	function onMouseLeave() {
		if (!tooltipEl) return;
		gsap.killTweensOf(tooltipEl);
		gsap.to(tooltipEl, {
			opacity: 0,
			scale: scale.tooltipCollapsed,
			duration: duration.fast,
			ease: ease.in
		});
	}

	function onMouseMove(e: MouseEvent) {
		if (!tooltipEl || !wrapperEl) return;
		const { x, y } = getPos(e);
		const h = tooltipEl.offsetHeight;
		gsap.to(tooltipEl, { x: x + 12, y: y - h - 8, duration: duration.follow, ease: ease.outSoft });
	}
</script>

<span
	bind:this={wrapperEl}
	class="inline-label"
	onmouseenter={onMouseEnter}
	onmouseleave={onMouseLeave}
	onmousemove={onMouseMove}
	role="tooltip"
>
	<span class="term-text">{label}</span>{#if number}<sup class="term-number">{number}</sup>{/if}
	<span bind:this={tooltipEl} class="tooltip-popup" aria-hidden="true">
		{info}
	</span>
</span>

<style>
	.inline-label {
		position: relative;
		cursor: pointer;
		display: inline;
	}

	.term-text {
		border-bottom: 1px dotted var(--color-dim);
	}

	.term-number {
		font-size: 0.6em;
		vertical-align: super;
		margin-left: 0.1em;
		color: var(--color-muted);
	}

	.tooltip-popup {
		position: absolute;
		left: 0;
		top: 0;
		pointer-events: none;
		white-space: nowrap;
		/*font-family: 'Hedvig', serif;*/
		font-size: 0.8em;
		color: var(--color-muted);
		background: #0e0e0e;
		border: 1px solid #222;
		border-radius: 10px;
		padding: 0.25em 0.6em;
		z-index: 9999;
		opacity: 0;
		will-change: transform, opacity;
	}
</style>
