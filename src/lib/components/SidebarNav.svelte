<script lang="ts">
	import { page } from '$app/state';
	import { resolveRoute } from '$app/paths';
	import { nav } from '$lib/data/nav';
	import SidebarLink from './SidebarLink.svelte';
	import { blur } from '$lib/knobs';
	import { navPresence, chromeVisibility } from '$lib/navPresence.svelte';

	const visibility = $derived(
		chromeVisibility(navPresence.hero, navPresence.footer, page.url.pathname === '/')
	);
	const hidden = $derived(visibility === 0);
	// filter: none at full visibility — any filter value (even blur(0)) would
	// break the backdrop-blur frosting.
	const presenceStyle = $derived(
		`opacity: ${visibility}; transform: translateX(${-60 * (1 - visibility)}px); ` +
			`filter: ${visibility < 1 ? `blur(${blur.exit * (1 - visibility)}px)` : 'none'}; ` +
			`pointer-events: ${visibility < 0.5 ? 'none' : 'auto'};`
	);

	function isActive(href: string): boolean {
		if (href === '/') return page.url.pathname === '/';
		return page.url.pathname.startsWith(href);
	}
</script>

<svelte:window />

<nav
	class="fixed top-0 left-0 h-screen w-40 border-r border-white/5 bg-[#080808]/70 backdrop-blur-2xl z-10"
	style={presenceStyle}
	inert={hidden}
	aria-hidden={hidden}
>
	<div class="relative z-10 flex flex-col h-full px-6 py-8 overflow-y-auto">
		<a href={resolveRoute('/')} class="mb-8 block w-fit">
			<div class=" px-2 py-1 text-fg text-xl leading-tight tracking-tight">Ben M.</div>
		</a>

		<ul class="space-y-2 mb-6">
			{#each nav.primary as link (link.href)}
				<li>
					<SidebarLink
						href={resolveRoute(link.href)}
						text={link.text}
						active={isActive(link.href)}
					/>
				</li>
			{/each}
		</ul>

		{#each nav.groups as group (group.label)}
			<hr class="border-[#181818] mb-6" />
			<div class="mb-6">
				<p
					class="text-subtle text-[0.6rem] tracking-widest uppercase mb-1"
					style="font-family: 'Pixelify Sans', sans-serif;"
				>
					{group.label}
				</p>
				<ul>
					{#each group.links as link (link.href)}
						<li>
							{#if link.external}
								<a
									href={link.href}
									target="_blank"
									rel="noopener noreferrer"
									class="text-sm text-dim hover:text-muted transition-colors"
								>
									{link.text}
								</a>
							{:else}
								<SidebarLink
									href={resolveRoute(link.href)}
									text={link.text}
									active={isActive(link.href)}
								/>{/if}
						</li>
					{/each}
				</ul>
			</div>
		{/each}
	</div>
</nav>
