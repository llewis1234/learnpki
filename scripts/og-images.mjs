// Makes the social preview images (Open Graph) in public/og/.
// Run with `npm run og` after you change SITE_NAME, SITE_URL, or a lesson's title,
// topic, level, or minutes. Commit the new PNG files.
//
// The text uses the fonts installed on your machine. For the closest match to the
// site, install Fraunces and DM Sans first. Georgia and Helvetica are the fallbacks.

import { readdir, readFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { SITE_NAME, SITE_URL } from '../site.config.mjs';

const W = 1200;
const H = 630;
const guidesDir = new URL('../src/content/docs/guides/', import.meta.url);
const outDir = new URL('../public/og/', import.meta.url);
const host = new URL(SITE_URL).host;
const logo = (await readFile(new URL('../src/assets/logo-light.svg', import.meta.url), 'utf8')).replace(/<\/?svg[^>]*>/g, '');

/** Reads the simple `key: value` lines of a lesson's frontmatter. */
function frontmatter(text) {
	const block = text.match(/^---\n([\s\S]*?)\n---/);
	const data = {};
	if (!block) return data;
	for (const line of block[1].split('\n')) {
		const m = line.match(/^(\w+):\s*(.*)$/);
		if (m) data[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
	}
	return data;
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Breaks text into lines of at most `max` characters, at spaces. */
function wrap(text, max) {
	const lines = [];
	let line = '';
	for (const word of text.split(' ')) {
		if (line && (line + ' ' + word).length > max) {
			lines.push(line);
			line = word;
		} else {
			line = line ? line + ' ' + word : word;
		}
	}
	if (line) lines.push(line);
	return lines;
}

function svg({ kicker, title, meta }) {
	const lines = wrap(title, 24).slice(0, 3);
	const size = lines.length > 2 ? 66 : 84;
	const titleY = 348 - ((lines.length - 1) * size * 1.1) / 2;
	const display = `font-family="Fraunces, Georgia, serif" font-weight="600"`;
	const body = `font-family="DM Sans, Helvetica Neue, Arial, sans-serif"`;
	// The same logo file the site header uses.
	const mark = (x, y, scale) => `<g transform="translate(${x} ${y}) scale(${scale})">${logo}</g>`;
	return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
	<rect width="${W}" height="${H}" fill="#f6efe1"/>
	<rect x="28" y="28" width="${W - 56}" height="${H - 56}" rx="8" fill="#fefbf4" stroke="#b7a68a" stroke-width="2"/>
	<rect x="40" y="40" width="${W - 80}" height="${H - 80}" rx="4" fill="none" stroke="#dccfb8" stroke-width="1.5"/>
	<g opacity="0.16">${mark(840, 190, 9.6)}</g>
	${mark(84, 78, 1.9)}
	<text x="164" y="123" ${display} font-size="42" fill="#17283b">${esc(SITE_NAME)}</text>
	<text x="84" y="${titleY - size * 0.92}" font-family="Fraunces, Georgia, serif" font-style="italic" font-size="34" fill="#b5411f">${esc(kicker)}</text>
	${lines
		.map((l, i) => `<text x="84" y="${titleY + i * size * 1.1 + 20}" ${display} font-size="${size}" letter-spacing="-1" fill="#17283b">${esc(l)}</text>`)
		.join('\n\t')}
	<path d="M84 498H${W - 84}" stroke="#b7a68a" stroke-width="2" stroke-dasharray="7 7"/>
	<text x="84" y="548" ${body} font-size="28" fill="#62594b">${esc(meta)}</text>
	<text x="${W - 84}" y="548" text-anchor="end" ${body} font-size="28" font-weight="600" fill="#b5411f">${esc(host)}</text>
</svg>`;
}

async function render(name, card) {
	await sharp(Buffer.from(svg(card))).png().toFile(join(fileURLToPath(outDir), `${name}.png`));
	console.log(`public/og/${name}.png`);
}

await mkdir(outDir, { recursive: true });

await render('site', {
	kicker: 'Free hands-on course',
	title: 'Learn certificates by building them.',
	meta: 'PKI · mTLS · EAP-TLS · ACME · SSH',
});

for (const file of (await readdir(guidesDir)).sort()) {
	if (!/\.mdx?$/.test(file)) continue;
	const data = frontmatter(await readFile(new URL(file, guidesDir), 'utf8'));
	if (!data.module) continue;
	await render(file.replace(/\.mdx?$/, ''), {
		kicker: `Module ${String(data.module).padStart(2, '0')}`,
		title: data.title,
		meta: `${data.topic} · ${data.level} · ${data.minutes} min`,
	});
}
