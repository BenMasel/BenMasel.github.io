import { error } from '@sveltejs/kit';
import { attachments, readAttachment } from '$lib/server/content';
import type { EntryGenerator, RequestHandler } from './$types';

// Serves content/attachments/ (where Obsidian puts pasted images) at /attachments/.
// Prerendered, so in production these are plain static files.
export const prerender = true;

export const entries: EntryGenerator = () => attachments.map((file) => ({ file }));

const TYPES: Record<string, string> = {
	png: 'image/png',
	jpg: 'image/jpeg',
	jpeg: 'image/jpeg',
	gif: 'image/gif',
	webp: 'image/webp',
	avif: 'image/avif',
	svg: 'image/svg+xml',
	pdf: 'application/pdf'
};

export const GET: RequestHandler = ({ params }) => {
	const body = readAttachment(params.file);
	if (!body) error(404, 'Attachment not found');
	const ext = params.file.split('.').pop()?.toLowerCase() ?? '';
	return new Response(new Uint8Array(body), {
		headers: { 'content-type': TYPES[ext] ?? 'application/octet-stream' }
	});
};
