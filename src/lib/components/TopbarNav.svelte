<script lang="ts">
	import { resolveRoute } from '$app/paths';

	function openMenu() {
		// TODO: wire up menu
	}
</script>

<nav class="fixed top-0 left-0 w-full h-16 border-b border-[#111] z-10">
	<div class="flex items-center justify-between h-full px-6">
		<a href={resolveRoute('/')} class="block w-fit">
			<div class="px-2 py-1 text-fg text-xl leading-tight tracking-tight">Ben M.</div>
		</a>

		<button
			type="button"
			onclick={openMenu}
			aria-label="Open menu"
			class="flex flex-col items-center justify-center gap-1 w-9 h-9 text-fg"
		>
			<span class="block w-5 h-px bg-current"></span>
			<span class="block w-5 h-px bg-current"></span>
			<span class="block w-5 h-px bg-current"></span>
		</button>
	</div>
</nav>
