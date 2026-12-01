import { gsap } from '$lib/gsap';
import { duration, ease, scale } from '$lib/knobs';

/**
 * Brings glossary terms rendered by the markdown pipeline to life: the definition
 * popup fades in next to the cursor and follows it while hovering.
 * Use on the element that contains the rendered article HTML.
 */
export function glossaryTooltips(node: HTMLElement) {
	const cleanups: (() => void)[] = [];

	for (const wrapper of node.querySelectorAll<HTMLElement>('[data-glossary-term]')) {
		const tooltip = wrapper.querySelector<HTMLElement>('.tooltip-popup');
		if (!tooltip) continue;

		const pos = (e: MouseEvent) => {
			const rect = wrapper.getBoundingClientRect();
			return { x: e.clientX - rect.left, y: e.clientY - rect.top, h: tooltip.offsetHeight };
		};

		const enter = (e: MouseEvent) => {
			const { x, y, h } = pos(e);
			gsap.killTweensOf(tooltip);
			gsap.set(tooltip, { x: x + 12, y: y - h + 8, scale: scale.tooltipCollapsed, opacity: 0 });
			gsap.to(tooltip, {
				y: y - h - 8,
				scale: 1,
				opacity: 1,
				duration: duration.base,
				ease: ease.outSoft
			});
		};

		const leave = () => {
			gsap.killTweensOf(tooltip);
			gsap.to(tooltip, {
				opacity: 0,
				scale: scale.tooltipCollapsed,
				duration: duration.fast,
				ease: ease.in
			});
		};

		const move = (e: MouseEvent) => {
			const { x, y, h } = pos(e);
			gsap.to(tooltip, { x: x + 12, y: y - h - 8, duration: duration.follow, ease: ease.outSoft });
		};

		wrapper.addEventListener('mouseenter', enter);
		wrapper.addEventListener('mouseleave', leave);
		wrapper.addEventListener('mousemove', move);
		cleanups.push(() => {
			wrapper.removeEventListener('mouseenter', enter);
			wrapper.removeEventListener('mouseleave', leave);
			wrapper.removeEventListener('mousemove', move);
			gsap.killTweensOf(tooltip);
		});
	}

	return {
		destroy() {
			cleanups.forEach((fn) => fn());
		}
	};
}
