/** sessionStorage key set once the intro has played; also read by app.html. */
export const INTRO_SEEN_KEY = 'intro-seen';

let resolveReady: () => void;

export const appReady = new Promise<void>((resolve) => {
	resolveReady = resolve;
});

export function markAppReady() {
	resolveReady();
}
