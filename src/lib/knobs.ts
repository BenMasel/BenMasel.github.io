// Single source of truth for animation timing/feel values used across
// animations.ts and GSAP-driven components. Keep one named knob per
// currently-distinct value even where two knobs share a number — merging
// near-duplicates is a deliberate follow-up, not part of this pass.

export const ease = {
	out: 'power3.out', // entrances, primary motion
	outSoft: 'power2.out', // secondary/settle motion, continuous follow
	in: 'power2.in', // exits
	linear: 'none' // scrubbed/scroll-tied motion
} as const;

export const duration = {
	instant: 0.06, // color snap with no perceived duration
	fast: 0.15, // micro-interaction exit (sidebar bar collapse, tooltip leave)
	follow: 0.18, // continuous pointer-follow tweens (tooltip move)
	base: 0.22, // default hover/tooltip enter transition
	colorSettle: 0.2, // sidebar link color settle after active flash
	medium: 0.35, // click nudge, split-line entrance settle
	entranceLines: 0.5, // heading split-line fade-in
	slow: 0.6 // scrollbar fill/label follow
} as const;

export const blur = {
	entrance: 20, // heading/word fade-in from blur
	scrub: 12, // scroll-scrubbed char reveal, footer content reveal
	exit: 8 // footer nav-link exit blur
} as const;

export const stagger = {
	chars: 0.01,
	charsWide: 0.02,
	words: 0.035,
	linesFast: 0.05
} as const;

export const scale = {
	tooltipCollapsed: 0.92
} as const;

export const scrub = {
	default: 1
} as const;

export const blurFilter = (px: number) => `blur(${px}px)`;
