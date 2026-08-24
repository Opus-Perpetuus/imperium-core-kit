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
});
