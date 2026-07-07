import adapter from '@sveltejs/adapter-auto';
import { mdsvex } from 'mdsvex';

let warnedAboutMdsvexModuleContext = false;

/** @type {import('@sveltejs/kit').Config} */
const config = {
	compilerOptions: {
		// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
		runes: ({ filename }) =>
			filename.split(/[/\\]/).includes('node_modules') ? undefined : true
	},

	kit: {
		// adapter-auto only supports some environments, see https://svelte.dev/docs/kit/adapter-auto for a list.
		// If your environment is not supported, or you settled on a specific environment, switch out the adapter.
		// See https://svelte.dev/docs/kit/adapters for more information about adapters.
		adapter: adapter()
	},
	preprocess: [mdsvex({ extensions: ['.svx', '.md'] })],
	extensions: ['.svelte', '.svx', '.md'],
	onwarn: (warning, defaultHandler) => {
		// mdsvex@0.12.7 still injects `<script context="module">` for frontmatter, which Svelte 5
		// flags as deprecated in favor of `<script module>`. No upstream fix exists yet, so this is
		// suppressed for every .md file. Remove once mdsvex emits the new syntax.
		if (warning.code === 'script_context_deprecated') {
			if (!warnedAboutMdsvexModuleContext) {
				console.warn(
					'[svelte.config.js] Suppressing recurring `script_context_deprecated` warnings from mdsvex-generated markdown (see comment in svelte.config.js).'
				);
				warnedAboutMdsvexModuleContext = true;
			}
			return;
		}
		defaultHandler(warning);
	}
};

export default config;
