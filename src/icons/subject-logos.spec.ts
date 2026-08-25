import { describe, expect, test } from 'bun:test';
import catalog from '../../../catalog.json';
import {
	SUBJECT_SLUGS,
	is_subject_logo_ref,
	resolve_subject_logo,
	subject_logo_ref,
	subject_logo_svg,
} from './subject-logos.ts';

describe('subject SVG logo registry', () => {
	test('every catalog L1 slug resolves to an SVG', () => {
		const slugs = (catalog as { subjects: Array<{ slug: string }> }).subjects.map(
			(s) => s.slug,
		);
		expect(slugs.length).toBe(19);
		for (const slug of slugs) {
			expect(SUBJECT_SLUGS.includes(slug as (typeof SUBJECT_SLUGS)[number])).toBe(
				true,
			);
			const svg = resolve_subject_logo(subject_logo_ref(slug));
			expect(svg).toBeTruthy();
			expect(String(svg)).toContain('<svg');
			expect(String(svg)).toContain('</svg>');
			expect(is_subject_logo_ref(subject_logo_ref(slug))).toBe(true);
			expect(subject_logo_svg(slug)).toBe(svg);
		}
	});

	test('theme-adaptive gradient, no hex, distinct glyphs', () => {
		const rendered = SUBJECT_SLUGS.map((slug) => subject_logo_svg(slug));
		expect(new Set(rendered).size).toBe(SUBJECT_SLUGS.length);
		for (const svg of rendered) {
			expect(svg).toContain('linearGradient');
			expect(svg).toContain('var(--imperium-primary)');
			expect(svg).toContain('var(--imperium-primary-alt)');
			expect(svg).toContain('viewBox="0 0 64 64"');
			expect(svg).not.toMatch(/#[0-9a-fA-F]{3,8}/);
		}
	});

	test('frontend glyph map stays in sync with kit json', async () => {
		const { readFileSync } = await import('node:fs');
		const { dirname, join } = await import('node:path');
		const { fileURLToPath } = await import('node:url');
		const here = dirname(fileURLToPath(import.meta.url));
		const json = JSON.parse(
			readFileSync(join(here, 'subject-logo-glyphs.json'), 'utf8'),
		) as Record<string, string>;
		const frontend = readFileSync(
			join(
				here,
				'../../../../frontend/src/app/components/module-management/subject-logo-glyphs.ts',
			),
			'utf8',
		);
		for (const [slug, inner] of Object.entries(json)) {
			expect(frontend).toContain(inner);
			expect(subject_logo_svg(slug)).toContain(inner);
		}
	});
});
