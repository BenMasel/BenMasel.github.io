<script lang="ts">
	import { gsap } from '$lib/gsap';
	import { page } from '$app/state';
	import { blur, duration, ease } from '$lib/knobs';
	import { chromeVisibility, navPresence } from '$lib/navPresence.svelte';

	interface Section {
		label: string;
		progress: number; // 0–1 scroll fraction where section starts
	}

	let { sections = [] as Section[] }: { sections?: Section[] } = $props();

	let currentLabel = $state('');

	const visibility = $derived(
		chromeVisibility(navPresence.hero, navPresence.footer, page.url.pathname === '/')
	);
	const presenceStyle = $derived(
		`opacity: ${visibility}; ` +
			`filter: ${visibility < 1 ? `blur(${blur.exit * (1 - visibility)}px)` : 'none'};`
	);

	function scrollbar(trackEl: HTMLElement) {
		const fillEl = trackEl.querySelector('.scrollbar-fill') as HTMLElement;
		const labelEl = trackEl.querySelector('.scrollbar-label') as HTMLElement | null;

		const footer = document.querySelector<HTMLElement>('footer');
		const maxScroll = footer
			? footer.getBoundingClientRect().top + window.scrollY
			: document.documentElement.scrollHeight - window.innerHeight;

		const onScroll = () => {
			const progress = maxScroll > 0 ? Math.min(window.scrollY / maxScroll, 1) : 0;

			gsap.to(fillEl, { scaleY: progress, duration: duration.slow, ease: ease.outSoft });

			if (labelEl) {
				gsap.to(labelEl, {
					top: `${progress * 100}%`,
					duration: duration.slow,
					ease: ease.outSoft
				});

				let label = '';
				for (let i = sections.length - 1; i >= 0; i--) {
					if (progress >= sections[i].progress) {
						label = sections[i].label;
						break;
					}
				}
				currentLabel = label;
			}
		};

		document.documentElement.classList.add('hide-scrollbar');
		window.addEventListener('scroll', onScroll, { passive: true });
		return () => {
			window.removeEventListener('scroll', onScroll);
			document.documentElement.classList.remove('hide-scrollbar');
		};
	}
</script>

<div
	class="pointer-events-none fixed top-0 right-5 z-50 hidden h-screen w-px py-12 md:block"
	style={presenceStyle}
	aria-hidden={visibility === 0}
>
	<div {@attach scrollbar} class="relative h-full w-full bg-white/10">
		<div
			class="scrollbar-fill absolute top-0 left-0 w-full bg-white/50 origin-top"
			style="height: 100%; transform: scaleY(0);"
		></div>

		{#if sections.length > 0}
			<div
				class="scrollbar-label absolute right-2 -translate-y-full text-[16px] tracking-tight text-white/50 whitespace-nowrap"
				style="top: 0%;"
			>
				{currentLabel}
			</div>

			{#each sections as section (section.progress)}
				<div
					class="absolute left-0 w-full h-[10px] z-10"
					style="top: calc({section.progress * 100}% - 2px); background: #080808;"
				></div>
			{/each}
		{/if}
	</div>
</div>

<style>
	:global(.hide-scrollbar) {
		scrollbar-width: none;
	}
	:global(.hide-scrollbar::-webkit-scrollbar) {
		display: none;
	}
</style>
