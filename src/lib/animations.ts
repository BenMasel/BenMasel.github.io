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
 * scrolls away, which brings the sidebar and scroll-progress bar in. The
 * hero's `.hero-exit` text fades out over the first part of that scroll, so
 * it's gone before the sidebar slides over it.
 */
export function heroNavSequence(hero: HTMLElement) {
	const progress = { value: 0 };
	navPresence.hero = 0;

	const exiting = hero.querySelectorAll<HTMLElement>('.hero-exit');
	const exit = exiting.length
		? gsap.to(exiting, {
				autoAlpha: 0,
				y: -24,
				filter: blurFilter(blur.scrub),
				ease: ease.linear,
				scrollTrigger: {
					trigger: hero,
					start: 'top top',
					end: 'bottom 75%',
					scrub: scrub.default
				}
			})
		: undefined;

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
			exit?.scrollTrigger?.kill();
			exit?.kill();
			if (exiting.length) gsap.set(exiting, { clearProps: 'all' });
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

/**
 * Home hero entrance, once the loading screen reveals the page: the name's
 * characters fade up, then `.hero-sub`, then every `.hero-corner` together.
 */
export function heroIntro(node: HTMLElement) {
	const name = node.querySelector<HTMLElement>('h1');
	const sub = node.querySelectorAll<HTMLElement>('.hero-sub');
	const corners = node.querySelectorAll<HTMLElement>('.hero-corner');
	// Split into words as well as chars, and keep each word's chars on one line:
	// bare char inline-blocks can wrap anywhere, which lets the name's flex
	// column shrink beside the profile links until "Masel" breaks mid-word.
	const split = name ? new SplitText(name, { type: 'words,chars' }) : undefined;
	if (split) gsap.set(split.words, { whiteSpace: 'nowrap' });

	// Hide everything up front so nothing flashes before appReady.
	gsap.set([...sub, ...corners], { opacity: 0 });
	if (split) gsap.set(split.chars, { opacity: 0 });

	let tl: gsap.core.Timeline | undefined;
	let cancelled = false;

	appReady.then(() => {
		if (cancelled) return;
		tl = gsap.timeline();
		if (split) {
			tl.fromTo(
				split.chars,
				{ opacity: 0, y: 16, filter: blurFilter(blur.entrance) },
				{
					opacity: 1,
					y: 0,
					filter: blurFilter(0),
					duration: duration.entranceLines,
					stagger: stagger.chars,
					ease: ease.out,
					clearProps: 'filter'
				}
			);
		}
		tl.fromTo(
			sub,
			{ opacity: 0, y: 8, filter: blurFilter(blur.entrance / 2) },
			{
				opacity: 1,
				y: 0,
				filter: blurFilter(0),
				duration: duration.slow,
				ease: ease.out,
				clearProps: 'filter'
			},
			'-=0.25'
		).to(corners, { opacity: 1, duration: 0.3, ease: ease.outSoft }, '-=0.15');
	});

	return {
		destroy() {
			cancelled = true;
			tl?.kill();
			split?.revert();
			gsap.set([...sub, ...corners], { clearProps: 'all' });
		}
	};
}
