/**
 * Named SVG logos for Imperium catalog subjects (Kirel `brand:` / `kirlet:` pattern).
 * Refs: `subject:<slug>` e.g. `subject:almacen`.
 * Degradado de 3 paradas con tokens de tema (como la corona de Imperium).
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

const GLYPHS: Record<string, string> = {
	almacen:
		'<path d="M32 8 L58 24 V56 H6 V24 Z M20 34 H28 V56 H20 Z M36 34 H44 V56 H36 Z M29 18 H35 V24 H29 Z"/>',
	configuracion:
		'<path d="M32 6 L37 10 43 8 46 13 52 15 52 21 58 25 56 31 58 37 52 41 52 47 46 49 43 54 37 52 32 56 27 52 21 54 18 49 12 47 12 41 6 37 8 31 6 25 12 21 12 15 18 13 21 8 27 10 Z M32 22 A10 10 0 1 0 32 42 A10 10 0 1 0 32 22 Z"/>',
	'configuraciones-de-vista':
		'<path d="M6 8 H30 V30 H6 Z M34 8 H58 V22 H34 Z M34 26 H58 V56 H34 Z M6 34 H30 V56 H6 Z"/>',
	'control-hospitalario':
		'<path d="M24 6 H40 V22 H56 V40 H40 V58 H24 V40 H8 V22 H24 Z"/>',
	'control-emergencias':
		'<path d="M32 6 L58 54 H6 Z M29 24 H35 V36 H29 Z M29 40 H35 V46 H29 Z"/>',
	'control-escolar':
		'<path d="M4 28 L32 14 L60 28 L32 42 Z M14 32 V46 C22 52 42 52 50 46 V32 L32 40 Z M54 30 V48 H58 V30 Z"/>',
	'control-municipal':
		'<path d="M8 56 V28 L32 10 L56 28 V56 Z M24 56 V38 H40 V56 Z M18 26 H24 V32 H18 Z M40 26 H46 V32 H40 Z M28 20 H36 V26 H28 Z"/>',
	'dispositivos-fisicos':
		'<path d="M8 10 H56 V40 H8 Z M14 16 H50 V34 H14 Z M26 44 H38 V50 H44 V54 H20 V50 H26 Z"/>',
	'facturacion-electronica':
		'<path d="M14 6 H40 L54 20 V58 H14 Z M40 6 V20 H54 Z M22 30 H46 V34 H22 Z M22 38 H40 V42 H22 Z M22 46 H36 V50 H22 Z"/>',
	logistica:
		'<path d="M4 22 H36 V42 H4 Z M36 28 H52 L60 40 V48 H36 Z M16 46 A7 7 0 1 0 16 60 A7 7 0 1 0 16 46 Z M48 46 A7 7 0 1 0 48 60 A7 7 0 1 0 48 46 Z"/>',
	pos: '<path d="M12 8 H52 V34 H12 Z M18 14 H30 V20 H18 Z M18 22 H38 V26 H18 Z M20 40 H44 V56 H20 Z M26 34 V40 H38 V34 Z"/>',
	pagos: '<path d="M14 16 A16 16 0 1 0 14 48 A16 16 0 1 0 14 16 Z M28 22 A16 16 0 1 0 28 54 A16 16 0 1 0 28 22 Z M36 30 V46 H40 V30 Z"/>',
	rh: '<path d="M20 10 A8 8 0 1 0 20 26 A8 8 0 1 0 20 10 Z M44 10 A8 8 0 1 0 44 26 A8 8 0 1 0 44 10 Z M4 54 C6 38 14 32 20 32 C26 32 34 38 36 54 Z M28 54 C30 38 38 32 44 32 C50 32 58 38 60 54 Z"/>',
	reportes:
		'<path d="M10 56 V30 H22 V56 Z M26 56 V14 H38 V56 Z M42 56 V36 H54 V56 Z"/>',
	planeacion:
		'<path d="M16 10 H48 V58 H16 Z M22 4 H28 V16 H22 Z M36 4 H42 V16 H36 Z M16 22 H48 V28 H16 Z M24 36 L30 42 L42 28 L38 24 L30 34 L28 32 Z"/>',
	'tableros-dinamicos':
		'<path d="M6 8 H28 V26 H6 Z M32 8 H58 V38 H32 Z M6 30 H28 V56 H6 Z M32 42 H58 V56 H32 Z"/>',
	turnos:
		'<path d="M32 4 A28 28 0 1 0 32 60 A28 28 0 1 0 32 4 Z M32 12 A20 20 0 1 1 32 52 A20 20 0 1 1 32 12 Z M30 18 H34 V33 L44 39 L42 43 L28 35 Z"/>',
	vehiculos:
		'<path d="M8 34 L16 20 H40 L54 34 H58 V46 H8 Z M18 42 A6 6 0 1 0 18 54 A6 6 0 1 0 18 42 Z M46 42 A6 6 0 1 0 46 54 A6 6 0 1 0 46 42 Z"/>',
	ventas:
		'<path d="M16 22 H48 L44 56 H20 Z M24 22 V16 A8 8 0 0 1 40 16 V22 H34 V16 A2 2 0 0 0 30 16 V22 Z"/>',
};

function wrap_logo(slug: string, inner: string): string {
	const safe = slug.replace(/[^a-z0-9-]/g, '') || 'x';
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-hidden="true"><defs><linearGradient id="subject-grad-${safe}" x1="32" y1="4" x2="32" y2="60" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="var(--imperium-primary)"/><stop offset="0.45" stop-color="color-mix(in srgb, var(--imperium-primary) 55%, var(--imperium-primary-alt))"/><stop offset="1" stop-color="var(--imperium-primary-alt)"/></linearGradient></defs><g fill="url(#subject-grad-${safe})" fill-rule="evenodd">${inner}</g></svg>`;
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
	const glyph = GLYPHS[slug];
	const inner =
		glyph ??
		`<text x="32" y="42" text-anchor="middle" font-family="system-ui,sans-serif" font-size="28" font-weight="700">${(slug[0] ?? '?').toUpperCase()}</text>`;
	const svg = wrap_logo(slug, inner);
	CACHE.set(slug, svg);
	return svg;
}

export function resolve_subject_logo(ref_or_slug: string): string | null {
	const slug = ref_or_slug.startsWith('subject:')
		? ref_or_slug.slice('subject:'.length)
		: ref_or_slug;
	if (!/^[a-z][a-z0-9-]*$/.test(slug)) return null;
	return subject_logo_svg(slug);
}
