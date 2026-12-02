// Scroll-driven visibility for the site chrome (sidebar and scroll-progress bar).
//
// Two scrubbed ScrollTriggers each write one progress value here:
//   - hero:   0 at the top of the home page, 1 once the hero has scrolled away
//             (driven by heroNavSequence, home page only)
//   - footer: 0 until the footer starts entering, 1 once the sidebar has exited
//             (driven by footerSequence, every page)
//
// Both derive their visibility from these instead of being tweened directly, so the hero intro and the footer exit never fight over the same
// inline styles on one element.
export const navPresence = $state({ hero: 0, footer: 0 });

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * On the home page the chrome is hidden over the hero and comes in as it
 * scrolls away; on every page it leaves at the footer.
 */
export const chromeVisibility = (hero: number, footer: number, isHome: boolean) =>
	(isHome ? clamp01(hero) : 1) * (1 - footer);
