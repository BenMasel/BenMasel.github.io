import { mount, unmount, type Component } from 'svelte';

const components = import.meta.glob<{ default: Component }>('/src/lib/demos/*.svelte');

/**
 * Mounts `src/lib/demos/<Name>.svelte` into each `<div data-demo="Name">`
 * placeholder the markdown pipeline emitted for a ```demo``` block.
 */
export function demos(node: HTMLElement) {
	const mounted: Record<string, unknown>[] = [];
	let destroyed = false;

	for (const target of node.querySelectorAll<HTMLElement>('[data-demo]')) {
		const load = components[`/src/lib/demos/${target.dataset.demo}.svelte`];
		load?.().then(({ default: Demo }) => {
			if (!destroyed) mounted.push(mount(Demo, { target }));
		});
	}

	return {
		destroy() {
			destroyed = true;
			mounted.forEach((instance) => unmount(instance));
		}
	};
}
