/**
 * Named SVG logos for Imperium catalog subjects (Kirel `brand:` / `kirlet:` pattern).
 * Refs: `subject:<slug>` e.g. `subject:almacen`.
 */

export const SUBJECT_SLUGS = [
	'almacen',
	'configuraciones-de-vista',
	'configuracion',
	'control-hospitalario',
	'control-emergencias',
	'control-escolar',
	'control-municipal',
	'dispositivos-fisicos',
	'facturacion-electronica',
	'logistica',
	'pos',
	'pagos',
	'rh',
	'reportes',
	'planeacion',
	'tableros-dinamicos',
	'turnos',
	'vehiculos',
	'ventas',
] as const;

export type SubjectSlug = (typeof SUBJECT_SLUGS)[number];

const PALETTE: Record<SubjectSlug, [string, string, string]> = {
	almacen: ['#1d4ed8', '#93c5fd', 'A'],
	'configuraciones-de-vista': ['#0f766e', '#5eead4', 'V'],
	configuracion: ['#334155', '#cbd5e1', 'C'],
	'control-hospitalario': ['#be123c', '#fda4af', 'H'],
	'control-emergencias': ['#c2410c', '#fdba74', 'E'],
	'control-escolar': ['#7c3aed', '#c4b5fd', 'S'],
	'control-municipal': ['#1e3a8a', '#93c5fd', 'M'],
	'dispositivos-fisicos': ['#155e75', '#67e8f9', 'D'],
	'facturacion-electronica': ['#365314', '#bef264', 'F'],
	logistica: ['#9a3412', '#fdba74', 'L'],
	pos: ['#0e7490', '#67e8f9', 'P'],
	pagos: ['#166534', '#86efac', '$'],
	rh: ['#6d28d9', '#ddd6fe', 'R'],
	reportes: ['#1e40af', '#bfdbfe', 'i'],
	planeacion: ['#a16207', '#fde68a', 'P'],
	'tableros-dinamicos': ['#075985', '#7dd3fc', 'T'],
	turnos: ['#9f1239', '#fecdd3', 'N'],
	vehiculos: ['#3f3f46', '#d4d4d8', 'K'],
	ventas: ['#047857', '#6ee7b7', 'V'],
};

function mark_svg(bg: string, fg: string, letter: string): string {
	const safe = letter.replace(/[^A-Za-z0-9$]/g, '') || '?';
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-hidden="true"><rect width="64" height="64" rx="14" fill="${bg}"/><circle cx="44" cy="18" r="8" fill="${fg}" opacity="0.35"/><text x="32" y="42" text-anchor="middle" font-family="system-ui,sans-serif" font-size="28" font-weight="700" fill="${fg}">${safe}</text></svg>`;
}

const CACHE = new Map<string, string>();

export function subject_logo_ref(slug: string): string {
	return `subject:${slug}`;
}

export function is_subject_logo_ref(ref: string): boolean {
	return /^subject:[a-z][a-z0-9-]*$/.test(ref);
}

export function subject_logo_svg(slug: string): string {
	const hit = CACHE.get(slug);
	if (hit) return hit;
	const pal = (PALETTE as Record<string, [string, string, string]>)[slug] ?? [
		'#334155',
		'#e2e8f0',
		(slug[0] ?? '?').toUpperCase(),
	];
	const svg = mark_svg(pal[0], pal[1], pal[2]);
	CACHE.set(slug, svg);
	return svg;
}

export function resolve_subject_logo(ref_or_slug: string): string | null {
	const slug = ref_or_slug.startsWith('subject:')
		? ref_or_slug.slice('subject:'.length)
		: ref_or_slug;
	if (!/^[a-z][a-z0-9-]*$/.test(slug)) return null;
	if (!(SUBJECT_SLUGS as readonly string[]).includes(slug) && !PALETTE[slug as SubjectSlug]) {
		if (!(SUBJECT_SLUGS as readonly string[]).includes(slug)) {
			return subject_logo_svg(slug);
		}
	}
	return subject_logo_svg(slug);
}
