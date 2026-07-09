<script lang="ts">
	import { onMount } from 'svelte';
	import { onNavigate, afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { gsap, ScrollSmoother, ScrollTrigger } from '$lib/gsap';
	import { footerSequence } from '$lib/animations';
	import './layout.css';
	import favicon from '$lib/assets/favicon.svg';
	import SidebarNav from '$lib/components/SidebarNav.svelte';
	import ScrollProgress from '$lib/components/ScrollProgress.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import TopbarNav from '$lib/components/TopbarNav.svelte';
	import LoadingPage from '$lib/components/LoadingPage.svelte';

	let { children } = $props();

	let loading = $state(true);
	let smoother: ScrollSmoother | undefined;

	// Lock scrolling while the loading screen covers the page.
	$effect(() => {
		// smoother?.paused(loading);
	});

	let cleanupFooterSequence: (() => void) | undefined;

	// The footer is rendered outside {@render children()}, so it persists across
	// client-side navigations while the page content around it changes height.
	// Its ScrollTrigger has to be torn down and rebuilt against the new layout
	// on every navigation, or its start/end positions go stale.
	function setupFooterSequence() {
		cleanupFooterSequence?.();
		cleanupFooterSequence = undefined;

		const footer = document.querySelector<HTMLElement>('footer');
		if (!footer) return;

		const sidebar = document.querySelector<HTMLElement>('nav');
		const scrollbar = document.querySelector<HTMLElement>('[data-scroll-progress]');
		const exits: { node: HTMLElement; x?: number }[] = [];
		if (sidebar) exits.push({ node: sidebar, x: -60 });
		if (scrollbar) exits.push({ node: scrollbar, x: 0 });

		cleanupFooterSequence = footerSequence(footer, exits).destroy;
	}

	onMount(() => {
		smoother = ScrollSmoother.create({ smooth: 1.5, effects: true });
		// smoother.paused(loading);
		ScrollTrigger.refresh();

		setupFooterSequence();

		return () => {
			smoother?.kill();
			cleanupFooterSequence?.();
		};
	});

	onNavigate(
		() =>
			new Promise((resolve) => {
				gsap.to('#smooth-content', {
					opacity: 0,
					y: -8,
					duration: 0.18,
					ease: 'power2.in',
					onComplete: resolve
				});
			})
	);

	afterNavigate((navigation) => {
		gsap.fromTo(
			'#smooth-content',
			{ opacity: 0, y: 12 },
			{ opacity: 1, y: 0, duration: 0.28, ease: 'power3.out' }
		);

		// afterNavigate also fires once for the initial page load, which onMount
		// already handles — only rebuild for genuine subsequent navigations.
		if (navigation.from) {
			requestAnimationFrame(() => setupFooterSequence());
		}
	});

	onMount(() => {
		const superSecretStuff = () => {
			console.log('%cLook behind you', 'font-size:20px;color:black;');
		};

		if ('requestIdleCallback' in window) {
			requestIdleCallback(superSecretStuff);
		} else {
			setTimeout(superSecretStuff, 0);
		}
	});
</script>

<svelte:head>
	<title>{page.data.title ?? 'Ben M.'}</title>
	<link rel="icon" href={favicon} />
</svelte:head>

{#if loading}
	<LoadingPage onComplete={() => (loading = false)} />
{/if}

{#if !loading}
	<ScrollProgress />
{/if}
<!-- <TopbarNav /> -->
<SidebarNav />
<div id="smooth-wrapper">
	<div id="smooth-content">
		<main class="pl-40 max-w-2xl mx-auto py-16 min-h-[100vh]">
			{@render children()}
		</main>
		<!-- <div class="h-[10vh]"></div> -->
		<Footer />
	</div>
</div>
