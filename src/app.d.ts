// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	namespace App {
		// interface Error {}
		// interface Locals {}
		/** Optional per-page <head> metadata, read by the root layout. */
		interface PageData {
			title?: string;
			ogTitle?: string;
			description?: string;
			ogType?: 'website' | 'article';
			publishedTime?: string;
		}
		// interface PageState {}
		// interface Platform {}
	}
}

export {};
