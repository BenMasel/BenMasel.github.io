import fs from 'node:fs';
import path from 'node:path';
import { dev } from '$app/environment';
import { site } from '$lib/site';
import { createVault } from './vault';

/*
 * The real Vault, built from `content/` at build time. This file only gathers
 * the inputs; everything the site knows about the vault lives in `vault.ts`.
 * Notes are read as raw strings, so nothing in them is ever compiled as code.
 */

const ATTACHMENTS_DIR = path.resolve('content/attachments');

const sources = Object.fromEntries(
	Object.entries(
		import.meta.glob('/content/**/*.md', {
			query: '?raw',
			import: 'default',
			eager: true
		}) as Record<string, string>
	).map(([p, raw]) => [p.slice('/content/'.length), raw])
);

/** Paths under `content/attachments/`, e.g. `diagram.png`. */
export const attachments: string[] = fs.existsSync(ATTACHMENTS_DIR)
	? (fs.readdirSync(ATTACHMENTS_DIR, { recursive: true }) as string[])
			.map((p) => p.split(path.sep).join('/'))
			.filter((p) => !p.split('/').some((part) => part.startsWith('.')))
			.filter((p) => fs.statSync(path.join(ATTACHMENTS_DIR, p)).isFile())
	: [];

export function readAttachment(file: string) {
	const full = path.resolve(ATTACHMENTS_DIR, file);
	if (!full.startsWith(ATTACHMENTS_DIR + path.sep) || !fs.existsSync(full)) return undefined;
	return fs.readFileSync(full);
}

export const vault = createVault({
	sources,
	attachments,
	demos: Object.keys(import.meta.glob('/src/lib/demos/*.svelte')).map((p) =>
		path.basename(p, '.svelte')
	),
	skills: Object.keys(import.meta.glob('/content/skills/*/logo.svg')).map(
		(p) => p.split('/').at(-2)!
	),
	includeDrafts: dev,
	cvOrder: site.cvOrder,
	warn: dev ? (message) => console.warn(`[content] ${message}`) : () => {}
});
