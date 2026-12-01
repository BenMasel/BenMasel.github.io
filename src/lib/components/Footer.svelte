<script lang="ts">
	import { resolveRoute } from '$app/paths';
	import type { Pathname } from '$app/types';

	const navLinks: [Pathname, string][] = [
		['/', 'About'],
		['/articles', 'Articles'],
		['/projects', 'Projects']
	];
</script>

<footer class="relative h-screen px-16 py-16" data-speed="1">
	<div class="grid grid-cols-3 gap-8 pt-30">
		<!-- Contact Info -->
		<div>
			<p class="footer-heading text-[0.7rem] uppercase text-subtle mb-4 font-semibold">
				Contact Info
			</p>
			<ul class="text-[0.58rem]">
				<!-- <li class="fi">
					<a
						href="mailto:"
						class="text-[0.58rem] text-dim hover:text-muted transition-colors duration-200"
					>
						email goes here
					</a>
				</li> -->
				<li class="fi">
					<a
						href="https://www.linkedin.com/in/ben-masel"
						target="_blank"
						rel="noopener noreferrer"
						class="text-[0.58rem] text-dim hover:text-muted transition-colors duration-200"
					>
						LinkedIn
					</a>
				</li>
				<li class="fi">
					<a
						href="https://github.com/benmasel"
						target="_blank"
						rel="noopener noreferrer"
						class="text-[0.58rem] text-dim hover:text-muted transition-colors duration-200"
					>
						GitHub
					</a>
				</li>
			</ul>
		</div>

		<!-- Navigation -->
		<div>
			<p class="footer-heading text-[0.7rem] uppercase text-subtle mb-4 font-semibold">
				Navigation
			</p>
			<ul class="text-[0.58rem]">
				{#each navLinks as [href, label] (href)}
					<li class="fi">
						<a
							href={resolveRoute(href)}
							class="text-[0.58rem] text-dim hover:text-muted transition-colors duration-200"
						>
							{label}
						</a>
					</li>
				{/each}
			</ul>
		</div>

		<!-- Made With -->
		<div>
			<p class="footer-heading text-[0.7rem] uppercase text-subtle mb-4 font-semibold">Made With</p>
			<ul class="text-[0.58rem]">
				{#each ['Svelte', 'GSAP', 'Heart <3'] as item (item)}
					<li class="fi text-[0.58rem] text-dim">{item}</li>
				{/each}
			</ul>
		</div>
	</div>

	<!-- Big name -->
	<div class="footer-name px-2 overflow-hidden absolute left-0 bottom-0 pointer-events-none">
		<h2
			class="font-medium leading-none text-[#1a1a1a] select-none"
			style="font-size: clamp(4rem, 20vw, 16rem); letter-spacing: -0.06em;"
		>
			Ben
		</h2>
	</div>
	<div class="footer-name px-2 overflow-hidden absolute right-0 bottom-0 pointer-events-none">
		<h2
			class="leading-none select-none"
			style="font-size: clamp(4rem, 20vw, 16rem); letter-spacing: -0.06em;"
		>
			Masel
		</h2>
	</div>
</footer>
