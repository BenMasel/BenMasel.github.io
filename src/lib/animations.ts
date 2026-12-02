import { gsap, SplitText } from '$lib/gsap';
import { blur, blurFilter, duration, ease, scrub, stagger } from '$lib/knobs';
import { appReady } from '$lib/loading';
import { navPresence } from '$lib/navPresence.svelte';

export function splitFadeInLines(node: HTMLElement) {
	const headings = Array.from(node.querySelectorAll<HTMLElement>('h1, h2, h3, h4, h5, h6'));
	const splits = headings.map((el) => new SplitText(el, { type: 'words,chars' }));

	let tl: gsap.core.Timeline | undefined;
	let cancelled = false;

	// Building the ScrollTrigger immediately would fire it right away for
	// content already in view, playing the entrance underneath the loading
	// screen. Wait for the loading screen to signal it's revealing the page.
	appReady.then(() => {
		if (cancelled) return;

		tl = gsap.timeline({
			scrollTrigger: {
				trigger: node,
				start: 'top 50%',
				toggleActions: 'play none none none'
			}
		});

		splits.forEach((split) => {
			tl!.from(
				split.chars,
				{
					opacity: 0,
					y: 16,
					filter: blurFilter(blur.entrance),
					duration: duration.entranceLines,
					stagger: stagger.chars,
					ease: ease.out
				},
				tl!.duration() - 0.15
			);
		});
	});

	return {
		destroy() {
			cancelled = true;
			splits.forEach((s) => s.revert());
			tl?.scrollTrigger?.kill();
		}
	};
}

export function splitScrubIn(
	node: HTMLElement,
	{ start = 90, end = 60 }: { start?: number; end?: number } = {}
) {
	const headings = Array.from(node.querySelectorAll<HTMLElement>('h1, h2, h3, h4, h5, h6, p'));
	const targets = headings.length ? headings : [node];
	const splits = targets.map((el) => new SplitText(el, { type: 'chars' }));

	const tl = gsap.timeline({
		scrollTrigger: {
			trigger: node,
			start: `top ${start}%`,
			end: `top ${end}%`,
			scrub: scrub.default
		}
	});

	splits.forEach((split) => {
		tl.from(
			split.chars,
			{
				opacity: 0,
				filter: blurFilter(blur.scrub),
				duration: 1,
				stagger: stagger.charsWide,
				ease: ease.linear
			},
			tl.duration() - 0.3
		);
	});

	return {
		destroy() {
			splits.forEach((s) => s.revert());
			tl.scrollTrigger?.kill();
		}
	};
}

export function footerSequence(footer: HTMLElement) {
	const headings = Array.from(footer.querySelectorAll<HTMLElement>('.footer-heading'));
	const names = Array.from(footer.querySelectorAll<HTMLElement>('.footer-name'));
	const links = Array.from(footer.querySelectorAll<HTMLElement>('.fi'));

	const headingSplits = headings.map((el) => new SplitText(el, { type: 'chars' }));
	const nameSplits = names.map((el) => new SplitText(el, { type: 'chars' }));

	const tl = gsap.timeline({
		scrollTrigger: {
			trigger: footer,
			start: 'top 85%',
			end: 'top top',
			scrub: scrub.default
		}
	});

	tl.addLabel('enter');

	// The sidebar and scroll-progress exits are expressed as navPresence.footer
	// rather than direct tweens, because the home page's hero intro also
	// controls their visibility.
	const footerProgress = { value: 0 };
	navPresence.footer = 0;
	tl.to(
		footerProgress,
		{
			value: 1,
			ease: ease.linear,
			onUpdate: () => {
				navPresence.footer = footerProgress.value;
			}
		},
		'enter'
	);

	tl.from(
		nameSplits.flatMap((s) => s.chars),
		{ opacity: 0, filter: blurFilter(blur.scrub), stagger: stagger.charsWide, ease: ease.linear },
		'enter+=0.15'
	).from(
		headingSplits.flatMap((s) => s.chars),
		{ opacity: 0, filter: blurFilter(blur.scrub), stagger: stagger.charsWide, ease: ease.linear },
		'enter+=0.35'
	);

	if (links.length) {
		tl.from(links, { opacity: 0, y: 12, stagger: stagger.words, ease: ease.out }, 'enter+=0.5');
	}

	return {
		destroy() {
			headingSplits.forEach((s) => s.revert());
			nameSplits.forEach((s) => s.revert());
			tl.scrollTrigger?.kill();
			tl.kill();

			// links are persistent elements (not SplitText-generated),
			// so unlike the splits above, killing the timeline leaves whatever inline
			// styles GSAP last applied in place. Clear them so a rebuilt sequence
			// (e.g. after a client-side navigation) starts from the true CSS baseline
			// instead of animating from/to a stale rendered value.
			if (links.length) gsap.set(links, { clearProps: 'all' });
			navPresence.footer = 0;
		}
	};
}

/**
 * Home page only: scrubs navPresence.hero from 0 to 1 as the full-screen hero
 * scrolls away, which brings the sidebar and scroll-progress bar in.
 */
export function heroNavSequence(hero: HTMLElement) {
	const progress = { value: 0 };
	navPresence.hero = 0;

	const tween = gsap.to(progress, {
		value: 1,
		ease: ease.linear,
		onUpdate: () => {
			navPresence.hero = progress.value;
		},
		scrollTrigger: {
			trigger: hero,
			start: 'top top',
			end: 'bottom 35%',
			scrub: scrub.default
		}
	});

	return {
		destroy() {
			tween.scrollTrigger?.kill();
			tween.kill();
			navPresence.hero = 0;
		}
	};
}

export function splitFadeIn(node: HTMLElement) {
	const split = new SplitText(node, { type: 'chars' });

	gsap.from(split.chars, {
		opacity: 0,
		y: 16,
		filter: blurFilter(blur.entrance),
		duration: duration.slow,
		stagger: stagger.linesFast,
		ease: ease.out,
		delay: 0.1
	});

	return {
		destroy() {
			split.revert();
		}
	};
}
