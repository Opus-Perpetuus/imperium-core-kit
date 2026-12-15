import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
	CORONIUM_CORE_ICON_NAMES,
	CORONIUM_FALLBACK_ICON,
	CORONIUM_ICON_NAMES,
	NOX_TO_CORONIUM,
	coronium_icon_svg,
	define_coronium_icon_element,
	fa_canonical_name,
	is_coronium_icon_name,
	mount_coronium_sprite,
	nox_icon_to_coronium,
	resolve_coronium_icon,
	set_coronium_sprite_url,
} from './coronium-icon.js';
import { coronium_logo_svg, define_coronium_logo_element, has_coronium_logo, CORONIUM_LOGO_APPS } from './coronium-logo.js';
import { NOX_ICON_NAMES } from '../icon-names.js';
import * as kit from '../../index.js';
import * as kit_browser from '../../index.browser.js';

const GEN = join(import.meta.dir, 'generated');
const read = (f: string) => readFileSync(join(GEN, f), 'utf8');
const eq = JSON.parse(read('fa-equivalences.json')) as {
	total: number;
	usados: string[];
	usados_pendientes: string[];
	equivalencias: Record<string, string | null>;
	alias: Record<string, string>;
};

describe('coronium-icon: resolución', () => {
	test('nombres Coronium y prefijo ci-', () => {
		expect(resolve_coronium_icon('cart')).toBe('cart');
		expect(resolve_coronium_icon('ci-cart')).toBe('cart');
		expect(is_coronium_icon_name('cart')).toBe(true);
		expect(is_coronium_icon_name('fa-cart')).toBe(false);
	});

	test('compatibilidad NOX_ICON_NAMES: todo nombre NOX (sin brand:) tiene ícono', () => {
		for (const n of NOX_ICON_NAMES) {
			if (n.startsWith('brand:')) continue;
			const c = nox_icon_to_coronium(n);
			expect(c, n).not.toBeNull();
			expect(is_coronium_icon_name(c!)).toBe(true);
			expect(resolve_coronium_icon(n)).toBe(c);
		}
		expect(NOX_TO_CORONIUM.close).toBe('x');
		expect(NOX_TO_CORONIUM.edit).toBe('pencil');
	});

	test('clases FA guardadas en datos siguen resolviendo (alias v4/v5 incluidos)', () => {
		expect(resolve_coronium_icon('fas fa-check-circle')).toBe('check-circle');
		expect(resolve_coronium_icon('fa-solid fa-xmark fa-2x')).toBe('x');
		expect(resolve_coronium_icon('fa fa-home')).toBe('house');
		expect(resolve_coronium_icon('fas fa-shopping-cart')).toBe('cart');
		expect(resolve_coronium_icon('far fa-trash-can')).toBe('trash3');
		expect(resolve_coronium_icon('fa-magnifying-glass')).toBe('search');
		expect(resolve_coronium_icon('fas fa-spinner fa-spin')).toBe('arrow-repeat');
		expect(resolve_coronium_icon('fa-circle-check')).toBe('check-circle');
		expect(fa_canonical_name('fas fa-times')).toBe('xmark');
	});

	test('los 356 nombres FA usados en Imperium tienen equivalencia completa', () => {
		expect(eq.usados.length).toBeGreaterThanOrEqual(350);
		expect(eq.usados_pendientes).toEqual([]);
		for (const n of eq.usados) {
			const c = resolve_coronium_icon(`fas fa-${n}`);
			expect(c, n).not.toBeNull();
		}
	});

	test('tabla de los 4 349 nombres FA 7.3.1: cada destino existe en el set', () => {
		expect(eq.total).toBe(4349);
		expect(Object.keys(eq.equivalencias).length).toBe(4349);
		for (const [fa, t] of Object.entries(eq.equivalencias)) if (t) expect(is_coronium_icon_name(t), fa).toBe(true);
	});

	test('desconocido → null y respaldo marcado', () => {
		expect(resolve_coronium_icon('fas fa-no-existe-jamas')).toBeNull();
		expect(resolve_coronium_icon('')).toBeNull();
		expect(resolve_coronium_icon(null)).toBeNull();
		const svg = coronium_icon_svg('no-existe');
		expect(svg).toContain(`#ci-${CORONIUM_FALLBACK_ICON}`);
		expect(svg).toContain('data-coronium-missing="no-existe"');
	});
});

describe('coronium-icon: marcado', () => {
	test('sprite, currentColor, tamaño y accesibilidad', () => {
		const deco = coronium_icon_svg('cart');
		expect(deco).toContain('viewBox="0 0 64 64"');
		expect(deco).toContain('fill="currentColor"');
		expect(deco).toContain('aria-hidden="true"');
		expect(deco).toContain('<use href="#ci-cart"/>');
		expect(deco).toContain('width="1em"');
		const lab = coronium_icon_svg('cart', { size: 'lg', label: 'Carrito <de> compras' });
		expect(lab).toContain('role="img"');
		expect(lab).toContain('width="24px"');
		expect(lab).toContain('<title>Carrito &#60;de&#62; compras</title>');
		expect(coronium_icon_svg('cart', { size: 32 })).toContain('width="32px"');
		expect(coronium_icon_svg('cart', { size: '2x' })).toContain('width="2em"');
		expect(coronium_icon_svg('cart', { spin: true })).toContain('ci-spin');
	});

	test('sprite externo', () => {
		set_coronium_sprite_url('/assets/coronium/coronium-sprite-core.svg');
		expect(coronium_icon_svg('cart')).toContain('href="/assets/coronium/coronium-sprite-core.svg#ci-cart"');
		set_coronium_sprite_url('');
	});

	test('mount_coronium_sprite monta una sola vez', () => {
		const nodes: Record<string, unknown> = {};
		const doc = {
			getElementById: (id: string) => nodes[id] ?? null,
			createElement: () => {
				const el = {
					id: '',
					innerHTML: '',
					setAttribute() {},
				};
				return el;
			},
			body: { prepend: (n: { id: string }) => (nodes[n.id] = n) },
			head: { append: (n: { id: string }) => (nodes[n.id] = n) },
		};
		expect(mount_coronium_sprite('<svg></svg>', doc)).toBe(true);
		expect(mount_coronium_sprite('<svg></svg>', doc)).toBe(false);
		expect(nodes['coronium-sprite-css']).toBeTruthy();
	});

	test('custom elements: sin DOM no hace nada; con registro, renderiza', () => {
		expect(define_coronium_icon_element()).toBe(false);
		expect(define_coronium_logo_element()).toBe(false);
		const reg = new Map<string, new () => any>();
		const g = globalThis as any;
		g.customElements = { get: (n: string) => reg.get(n), define: (n: string, c: any) => reg.set(n, c) };
		g.HTMLElement = class {
			attrs = new Map<string, string>();
			innerHTML = '';
			isConnected = true;
			getAttribute(n: string) {
				return this.attrs.get(n) ?? null;
			}
			hasAttribute(n: string) {
				return this.attrs.has(n);
			}
			removeAttribute(n: string) {
				this.attrs.delete(n);
			}
		};
		try {
			expect(define_coronium_icon_element()).toBe(true);
			expect(define_coronium_logo_element()).toBe(true);
			const Icon = reg.get('coronium-icon')!;
			const el = new Icon();
			el.attrs.set('name', 'fas fa-user');
			el.attrs.set('size', 'sm');
			el.connectedCallback();
			expect(el.innerHTML).toContain('#ci-person');
			expect(el.innerHTML).toContain('width="16px"');
			const Logo = reg.get('coronium-logo')!;
			const lo = new Logo();
			lo.attrs.set('app', 'almacen');
			lo.attrs.set('contenedor', '');
			lo.connectedCallback();
			expect(lo.innerHTML).toContain('data-variant="con-contenedor"');
		} finally {
			delete g.customElements;
			delete g.HTMLElement;
		}
	});
});

describe('coronium-logo: contrato con/sin contenedor', () => {
	test('cada app del catálogo tiene las dos variantes', () => {
		for (const app of CORONIUM_LOGO_APPS) {
			expect(has_coronium_logo(app, 'con-contenedor'), app).toBe(true);
			expect(has_coronium_logo(`subject:${app}`, 'sin-contenedor'), app).toBe(true);
		}
		const con = coronium_logo_svg('almacen', { variant: 'con-contenedor', label: 'Almacén' });
		const sin = coronium_logo_svg('almacen');
		expect(con).not.toBe(sin);
		expect(con).toContain('role="img"');
		expect(sin).toContain('data-variant="sin-contenedor"');
		expect(sin).toContain('var(--imperium-primary)');
		expect(coronium_logo_svg('no-existe')).toContain('data-coronium-missing="no-existe"');
	});
});

describe('generado: retícula y licencias', () => {
	const sprite = read('coronium-sprite.svg');
	const core = read('coronium-sprite-core.svg');
	const symbols = [...sprite.matchAll(/<symbol id="ci-([a-z0-9-]+)" viewBox="0 0 64 64">(.*?)<\/symbol>/g)];

	test('un símbolo por nombre y núcleo completo', () => {
		expect(symbols.map((m) => m[1])).toEqual([...CORONIUM_ICON_NAMES]);
		for (const n of CORONIUM_CORE_ICON_NAMES) expect(core, n).toContain(`id="ci-${n}"`);
		expect(CORONIUM_ICON_NAMES.length).toBeGreaterThan(1000);
	});

	test('sin transform, trazos ni colores fijos; tinta dentro del límite duro 4–60', () => {
		expect(sprite).not.toMatch(/transform=|stroke|#[0-9a-fA-F]{3,6}\b|fill="(?!currentColor)/);
		const rep = JSON.parse(read('coronium-report.json')) as { iconos: Record<string, { caja: number[]; keyline: string }> };
		expect(Object.keys(rep.iconos).sort()).toEqual([...CORONIUM_ICON_NAMES].sort());
		for (const [name, r] of Object.entries(rep.iconos)) {
			expect(Math.min(r.caja[0]!, r.caja[1]!), name).toBeGreaterThanOrEqual(4);
			expect(Math.max(r.caja[2]!, r.caja[3]!), name).toBeLessThanOrEqual(60);
			expect(['cuadrado', 'circulo', 'horizontal', 'vertical']).toContain(r.keyline);
		}
	});

	test('NOTICE con la licencia de cada fuente', () => {
		const notice = read('NOTICE');
		for (const s of ['Bootstrap Icons', 'MIT', 'Tabler', 'Phosphor', 'Remix Icon License', 'Fluent', 'Carbon', 'Apache', 'Heroicons', 'Iconoir', 'Lucide']) expect(notice).toContain(s);
		expect(notice).toContain('Font Awesome no aporta');
	});

	test('el kit exporta los dos componentes (entrada normal y ./browser)', () => {
		for (const mod of [kit, kit_browser] as Array<Record<string, unknown>>) {
			expect(typeof mod.coronium_icon_svg).toBe('function');
			expect(typeof mod.coronium_logo_svg).toBe('function');
			expect(typeof mod.define_coronium_icon_element).toBe('function');
			expect(typeof mod.define_coronium_logo_element).toBe('function');
			expect(typeof mod.resolve_coronium_icon).toBe('function');
		}
	});
});
