<script lang="ts">
	import { page } from '$app/state';
	import { resolveRoute } from '$app/paths';
	import { nav, type NavEntry } from '$lib/data/nav';
	import { blur } from '$lib/knobs';
	import { navPresence, chromeVisibility } from '$lib/navPresence.svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import { gsap, ScrollSmoother } from '$lib/gsap';
	import { duration, ease } from '$lib/knobs';

	interface Listing {
		count: number;
		/** Slugs of the first few entries, shown when the section is open. */
		recent?: string[];
	}

	let {
		data
	}: {
		data: { articles: Listing; projects: Listing; notes: Listing; builtAt: string };
	} = $props();

	// Widened from the literal tuple so optional fields like `listing` can be read.
	const primary: NavEntry[] = nav.primary;

	const visibility = $derived(
		chromeVisibility(navPresence.hero, navPresence.footer, page.url.pathname === '/')
	);
	const hidden = $derived(visibility === 0);
	// filter: none at full visibility, so the settled sidebar isn't left
	// rendering through a no-op blur(0) filter.
	const presenceStyle = $derived(
		`opacity: ${visibility}; transform: translateX(${-60 * (1 - visibility)}px); ` +
			`filter: ${visibility < 1 ? `blur(${blur.exit * (1 - visibility)}px)` : 'none'}; ` +
			`pointer-events: ${visibility < 0.5 ? 'none' : 'auto'};`
	);

	function isActive(href: string): boolean {
		if (href === '/') return page.url.pathname === '/';
		return page.url.pathname.startsWith(href);
	}

	// Below md the fixed sidebar is replaced by a menu button that opens the
	// same tree as a full-screen modal <dialog>.
	let menu: HTMLDialogElement | undefined = $state();
	let menuOpen = $state(false);
	const desktop = new MediaQuery('min-width: 768px');

	function openMenu() {
		if (!menu) return;
		menu.showModal();
		menuOpen = true;
		// The dialog doesn't stop wheel/touch scrolling the page behind it.
		ScrollSmoother.get()?.paused(true);
		gsap.fromTo(menu, { opacity: 0 }, { opacity: 1, duration: duration.base, ease: ease.out });
	}

	function closeMenu() {
		menu?.close();
	}

	// Fires for closeMenu(), Escape, and link clicks alike.
	function onMenuClose() {
		menuOpen = false;
		ScrollSmoother.get()?.paused(false);
	}

	// A link inside the menu (including the current page) closes it.
	function onMenuClick(e: MouseEvent) {
		if ((e.target as Element).closest('a')) closeMenu();
	}

	// Widening past md hides the dialog with CSS but would leave the page inert.
	$effect(() => {
		if (desktop.current && menu?.open) closeMenu();
	});

	const menuButtonClass =
		'rounded border border-white/10 bg-[#080808]/80 px-2 py-0.5 text-dim backdrop-blur transition-colors hover:border-accent/40 hover:text-accent';

	function childHref(section: NavEntry['listing'], slug: string) {
		if (section === 'articles') return resolveRoute('/articles/[slug]', { slug });
		if (section === 'projects') return resolveRoute('/projects/[slug]', { slug });
		throw new Error(`The ${section} listing has no child pages to expand.`);
	}
</script>

{#snippet tree(textClass: string, inMenu: boolean)}
	<div
		class="flex h-full flex-col justify-between overflow-y-auto py-6 font-mono leading-[1.9] {textClass}"
	>
		<div class="flex items-center justify-between">
			<a href={resolveRoute('/')} class="block text-fg">
				<span class="text-accent">~</span>/benmasel<span class="animate-pulse text-accent">▍</span>
			</a>
			{#if inMenu}
				<button type="button" onclick={closeMenu} class={menuButtonClass}>close</button>
			{/if}
		</div>

		<ul>
			{#each primary as entry, i (entry.href)}
				{@const active = isActive(entry.href)}
				{@const last = i === primary.length - 1}
				{@const listing = entry.listing ? data[entry.listing] : undefined}
				{@const recent = entry.expand ? (listing?.recent ?? []) : []}
				<li>
					<a
						href={resolveRoute(entry.href)}
						aria-current={page.url.pathname === entry.href ? 'page' : undefined}
						class="flex rounded px-1 whitespace-pre transition-colors {active
							? 'bg-white/[0.04] text-ink'
							: 'text-dim hover:bg-white/[0.02] hover:text-muted'}"
					>
						<span class="text-faint">{last ? '└─ ' : '├─ '}</span>{entry.file}
						<span class="ml-auto {active ? 'text-accent' : 'text-faint'}"
							>{active ? '●' : (listing?.count ?? '')}</span
						>
					</a>
					{#if active && recent.length}
						<ul>
							{#each recent as slug, j (slug)}
								{@const href = childHref(entry.listing, slug)}
								<li>
									<a
										{href}
										aria-current={page.url.pathname === href ? 'page' : undefined}
										class="flex px-1 whitespace-pre transition-colors {page.url.pathname === href
											? 'text-ink'
											: 'text-dim hover:text-muted'}"
									>
										<span class="text-faint"
											>{last ? '   ' : '│  '}{j === recent.length - 1 ? '└─ ' : '├─ '}</span
										><span class="truncate">{slug}</span>
									</a>
								</li>
							{/each}
						</ul>
					{/if}
				</li>
			{/each}
		</ul>

		<div>
			<p class="mb-1 text-faint">$ ls ./elsewhere</p>
			<div class="mb-3 grid grid-cols-4 gap-1">
				{#each nav.contact as link (link.href)}
					{@const external = link.href.startsWith('http')}
					<a
						href={link.href}
						title={link.text}
						aria-label={link.text}
						target={external ? '_blank' : undefined}
						rel={external ? 'noopener noreferrer' : undefined}
						class="flex aspect-square items-center justify-center rounded border border-white/5 text-dim transition-colors hover:border-accent/40 hover:text-accent"
						>{link.glyph}</a
					>
				{/each}
			</div>
			<p class="text-[0.42rem] leading-relaxed text-faint">
				© {data.builtAt.slice(0, 4)} · built {data.builtAt}
			</p>
		</div>
	</div>
{/snippet}

<nav
	class="fixed top-0 left-0 z-10 hidden h-screen w-40 border-r border-white/5 md:block"
	style={presenceStyle}
	inert={hidden}
	aria-hidden={hidden}
>
	{@render tree('px-4 text-[0.55rem]', false)}
</nav>

<button
	type="button"
	onclick={openMenu}
	aria-haspopup="dialog"
	aria-expanded={menuOpen}
	class="fixed top-5 right-5 z-20 font-mono text-[0.55rem] md:hidden {menuButtonClass}"
>
	menu
</button>

<dialog
	bind:this={menu}
	onclose={onMenuClose}
	onclick={onMenuClick}
	aria-label="Site menu"
	class="m-0 h-dvh max-h-none w-screen max-w-none bg-[#080808] p-0 text-muted backdrop:bg-transparent md:hidden"
>
	{@render tree('px-6 text-[0.75rem]', true)}
</dialog>
