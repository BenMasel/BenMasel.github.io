export interface Skill {
	name: string;
	src: string;
	color: string;
}

const FALLBACK_COLOR = '#6ee7b7';

function rgbToHsl(r: number, g: number, b: number) {
	const max = Math.max(r, g, b);
	const min = Math.min(r, g, b);
	const l = (max + min) / 2;
	let h = 0;
	let s = 0;
	if (max !== min) {
		const d = max - min;
		s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
		switch (max) {
			case r:
				h = (g - b) / d + (g < b ? 6 : 0);
				break;
			case g:
				h = (b - r) / d + 2;
				break;
			default:
				h = (r - g) / d + 4;
		}
		h /= 6;
	}
	return { h: h * 360, s, l };
}

function hslToHex(h: number, s: number, l: number) {
	const c = (1 - Math.abs(2 * l - 1)) * s;
	const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
	const m = l - c / 2;
	let [r, g, b] = [0, 0, 0];
	if (h < 60) [r, g, b] = [c, x, 0];
	else if (h < 120) [r, g, b] = [x, c, 0];
	else if (h < 180) [r, g, b] = [0, c, x];
	else if (h < 240) [r, g, b] = [0, x, c];
	else if (h < 300) [r, g, b] = [x, 0, c];
	else [r, g, b] = [c, 0, x];
	const toHex = (v: number) =>
		Math.round((v + m) * 255)
			.toString(16)
			.padStart(2, '0');
	return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function parseColorToHsl(input: string) {
	let value = input.trim().toLowerCase();
	if (value === 'none' || value === 'transparent' || value === 'currentcolor') return null;
	const named: Record<string, string> = { white: '#ffffff', black: '#000000' };
	value = named[value] ?? value;

	if (value.startsWith('#')) {
		let hex = value.slice(1);
		if (hex.length === 3)
			hex = hex
				.split('')
				.map((c) => c + c)
				.join('');
		if (hex.length !== 6) return null;
		const r = parseInt(hex.slice(0, 2), 16) / 255;
		const g = parseInt(hex.slice(2, 4), 16) / 255;
		const b = parseInt(hex.slice(4, 6), 16) / 255;
		return rgbToHsl(r, g, b);
	}

	const rgbMatch = value.match(/rgba?\(([^)]+)\)/);
	if (rgbMatch) {
		const [r, g, b] = rgbMatch[1].split(',').map((p) => parseFloat(p));
		return rgbToHsl(r / 255, g / 255, b / 255);
	}

	return null;
}

// Picks the most vivid fill weighted by the length of its path data (a proxy for
// how much of the logo it covers), then remaps it into a saturation/lightness
// band that stays legible as text/border on a near-black background.
function extractAccentColor(svg: string): string {
	const shapeTags = svg.match(/<(?:path|circle|rect|polygon|ellipse)[^>]*>/g) ?? [];
	let best: { h: number; s: number; weight: number } | null = null;

	for (const tag of shapeTags) {
		const fillMatch = tag.match(/fill="([^"]+)"/);
		if (!fillMatch) continue;
		const hsl = parseColorToHsl(fillMatch[1]);
		if (!hsl || hsl.s < 0.2 || hsl.l < 0.15 || hsl.l > 0.9) continue;

		const dMatch = tag.match(/\sd="([^"]*)"/);
		const weight = dMatch ? dMatch[1].length : 100;
		if (!best || weight > best.weight) best = { h: hsl.h, s: hsl.s, weight };
	}

	if (!best) return FALLBACK_COLOR;

	const s = Math.min(Math.max(best.s, 0.55), 0.75);
	const l = 0.62;
	return hslToHex(best.h, s, l);
}

const svgSources = import.meta.glob('/content/skills/*/logo.svg', {
	eager: true,
	query: '?raw',
	import: 'default'
}) as Record<string, string>;

const svgUrls = import.meta.glob('/content/skills/*/logo.svg', {
	eager: true,
	query: '?url',
	import: 'default'
}) as Record<string, string>;

// Colors are derived once per page load, when this module first runs, and reused
// for every render since SVG parsing/HSL math isn't free to redo per component.
export const skills: Skill[] = Object.entries(svgSources)
	.map(([path, raw]) => {
		const name = path.split('/').at(-2)!;
		return { name, src: svgUrls[path], color: extractAccentColor(raw) };
	})
	.sort((a, b) => a.name.localeCompare(b.name));

/** Case-insensitive lookup by folder name, as used in a project's `skills:` list. */
export function findSkill(name: string): Skill | undefined {
	const key = name.toLowerCase();
	return skills.find((s) => s.name.toLowerCase() === key);
}
