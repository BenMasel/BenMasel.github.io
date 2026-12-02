<script lang="ts">
	import { onMount } from 'svelte';
	import { onNavigate, afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { gsap, ScrollSmoother, ScrollTrigger } from '$lib/gsap';
	import { footerSequence } from '$lib/animations';
	import './layout.css';
	import SidebarNav from '$lib/components/SidebarNav.svelte';
	import ScrollProgress from '$lib/components/ScrollProgress.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import LoadingPage from '$lib/components/LoadingPage.svelte';
	import { INTRO_SEEN_KEY, markAppReady } from '$lib/loading';
	import { site } from '$lib/site';

	let { children, data } = $props();

	// The intro counter only plays on the first visit to the home page in a
	// session. Anyone landing on an article (or coming back) gets the page at once.
	// app.html hides the prerendered overlay before first paint for repeat visits.
	let loading = $state(page.url.pathname === '/');
	let smoother: ScrollSmoother | undefined;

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

		// The sidebar and scroll-progress bar exit via navPresence, which
		// footerSequence drives, so they aren't passed in here.
		cleanupFooterSequence = footerSequence(footer).destroy;
	}

	onMount(() => {
		if (loading && !sessionStorage.getItem(INTRO_SEEN_KEY)) {
			sessionStorage.setItem(INTRO_SEEN_KEY, '1');
		} else {
			loading = false;
			markAppReady();
		}
	});

	onMount(() => {
		smoother = ScrollSmoother.create({ smooth: 1.5, effects: true });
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
				gsap.to('#page-transition', {
					opacity: 0,
					y: -8,
					duration: 0.18,
					ease: 'power2.in',
					onComplete: resolve
				});
			})
	);

	afterNavigate((navigation) => {
		// SvelteKit has just set the native scroll position (top, the restored
		// back/forward position, or a #hash target). ScrollSmoother keeps its own
		// copy of the scroll position and its ResizeObserver would push the old
		// one back as soon as the new page changes the content height, so sync it
		// now, before that observer fires.
		if (navigation.from) smoother?.scrollTop(window.scrollY);

		gsap.fromTo(
			'#page-transition',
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
	<title>{page.data.title ?? site.name}</title>
	<meta name="description" content={page.data.description ?? site.description} />
	<link rel="canonical" href={site.url + page.url.pathname} />
	<link rel="icon" type="image/jpeg" href="/img/clippy.jpg" />
	<link rel="apple-touch-icon" href="/img/clippy.jpg" />
	<link rel="alternate" type="application/rss+xml" title={site.name} href="/rss.xml" />
	<!-- Link previews (LinkedIn, Discord, Slack, …) -->
	<meta property="og:site_name" content={site.name} />
	<meta property="og:title" content={page.data.ogTitle ?? page.data.title ?? site.name} />
	<meta property="og:description" content={page.data.description ?? site.description} />
	<meta property="og:url" content={site.url + page.url.pathname} />
	<meta property="og:type" content={page.data.ogType ?? 'website'} />
	{#if page.data.publishedTime}
		<meta property="article:published_time" content={page.data.publishedTime} />
	{/if}
	<meta name="twitter:card" content="summary" />
</svelte:head>

{#if loading}
	<LoadingPage onComplete={() => (loading = false)} />
{/if}

{#if !loading}
	<ScrollProgress />
{/if}
<SidebarNav data={data.sidebar} />
<div id="smooth-wrapper">
	<div id="smooth-content" class="relative">
		<!-- ScrollSmoother owns #smooth-content's transform (that's how it scrolls),
		     so the page-transition tween animates this inner wrapper instead. -->
		<div id="page-transition">
			<main class="mx-auto min-h-[100vh] max-w-2xl px-6 py-16 md:px-0 md:pl-40">
				{@render children()}
			</main>
			<Footer />
		</div>
	</div>
</div>
