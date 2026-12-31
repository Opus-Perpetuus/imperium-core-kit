//   #region LANDING DOCUMENT (pure default / apply / sanitize)

import { PUBLIC_SESSION_START_PATH } from "../auth/principal.js";
import defaultHomeDocument from "../../data/landing-home-default.json";
import homeDocumentV1 from "../../data/landing-home-v1.json";
import {
  plan_ui_node,
  validate_page_descriptor,
  type NoxPageValidationResult,
  type NoxUiRenderPlan,
  type NoxUiValidationIssue,
} from "./ui-descriptor.js";

export type LandingCodeApplyResult =
  | { ok: true; document: Record<string, unknown> }
  | { ok: false; issues: NoxUiValidationIssue[] };

function is_plain_object(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function structured_clone_json<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

/**
 * La landing que trae el producto.
 *
 * Antes eran dos bloques ("Configura esta landing desde el administrador"), asi
 * que una instalacion nueva abria con un cartel de obra en su pagina publica.
 * Ahora trae una landing completa —portada, cifras, servicios, galeria,
 * preguntas, llamada y pie— armada con las mismas secciones que ofrece el
 * editor, para que el sitio se vea terminado desde el primer arranque y quien
 * lo vaya a ajustar empiece cambiando textos en vez de partiendo de cero.
 *
 * Sigue la estructura de un escaparate: portada con fotos al lado, tarjetas
 * con encabezado de seccion, cifras, una galeria centrada con la frase de la
 * casa, preguntas, llamada y pie con la marca.
 *
 * `ensure_home` la siembra cuando no hay fila, o cuando la fila sigue siendo
 * exacta una plantilla anterior (`is_untouched_default_home`): una landing que
 * alguien edito no se toca nunca.
 *
 * Es tambien la plantilla que carga el boton "Cargar plantilla de muestra" del
 * editor, para que no haya dos versiones que se separen.
 *
 * Valida contra el catalogo `nox.*` completo (no el set reducido del MVP).
 */
export function default_home_document(): Record<string, unknown> {
  return structured_clone_json(defaultHomeDocument) as Record<string, unknown>;
}

/**
 * La plantilla anterior, congelada.
 *
 * Se conserva solo para reconocerla **exacta** en `is_untouched_default_home`:
 * una instalacion que se quedo con ella sin cambiar una coma recibe la nueva;
 * una que la edito conserva su trabajo. Nada la vuelve a sembrar.
 */
export function home_document_v1(): Record<string, unknown> {
  return structured_clone_json(homeDocumentV1) as Record<string, unknown>;
}

export function legacy_placeholder_home_document(
  href: string = "/login",
): Record<string, unknown> {
  return {
    id: "portal.home",
    owner: "portal",
    title: "Inicio",
    page: {
      component: "nox.page",
      children: [
        {
          component: "nox.markdown-view",
          props: {
            block: "hero",
            content:
              "# Bienvenido\n\nConfigura esta landing desde el administrador.",
          },
        },
        {
          component: "nox.stack",
          props: { gap: 1 },
          children: [
            {
              component: "nox.button",
              text: "Entrar",
              props: { href },
            },
          ],
        },
      ],
    },
  };
}

/**
 * Este documento es, palabra por palabra, el cartel de obra de fabrica.
 *
 * Compara la forma, no el texto suelto: solo asi se distingue "nadie la ha
 * tocado" de "alguien escribio algo que se le parece", y solo lo primero se
 * puede reemplazar sin pisarle el trabajo a nadie.
 */
export function is_legacy_placeholder_home(document: unknown): boolean {
  if (!is_plain_object(document)) return false;
  try {
    const actual = JSON.stringify(sort_keys(document));
    return ["/login", `/${PUBLIC_SESSION_START_PATH}`].some(
      (href) =>
        actual ===
        JSON.stringify(sort_keys(legacy_placeholder_home_document(href))),
    );
  } catch {
    return false;
  }
}

/**
 * Este documento es, palabra por palabra, una plantilla que el producto sembro
 * antes (el cartel de obra o la landing anterior a la actual).
 *
 * `ensure_home` usa esto para cambiarla por la plantilla vigente: nadie la
 * toco, asi que no hay trabajo que pisar.
 */
export function is_untouched_default_home(document: unknown): boolean {
  if (!is_plain_object(document)) return false;
  if (is_legacy_placeholder_home(document)) return true;
  try {
    return (
      JSON.stringify(sort_keys(document)) ===
      JSON.stringify(sort_keys(home_document_v1()))
    );
  } catch {
    return false;
  }
}

/** Orden de claves estable: dos documentos iguales comparan iguales. */
function sort_keys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sort_keys);
  if (!is_plain_object(value)) return value;
  const out: Record<string, unknown> = {};
  for (const key of Object.keys(value).sort()) out[key] = sort_keys(value[key]);
  return out;
}

/**
 * Parse landing JSON. Invalid JSON or unknown component ids never return a
 * partial document — the caller keeps the last good one.
 *
 * Unlike Kirel's MVP bind set, this accepts every catalog `nox.*` id.
 */
export function apply_landing_code(text: string): LandingCodeApplyResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch (e) {
    return {
      ok: false,
      issues: [
        {
          path: "$",
          message: e instanceof Error ? e.message : "JSON inválido",
        },
      ],
    };
  }
  const check = validate_page_descriptor(parsed);
  if (check.ok === false) {
    return { ok: false, issues: check.issues };
  }
  return { ok: true, document: parsed as Record<string, unknown> };
}

/**
 * Walk a draft/published page document and sanitize every `nox.html` node's
 * `props.html` before persist. Returns a deep-cloned document.
 */
export function sanitize_page_document_html(
  document: unknown,
  sanitize: (html: string) => string,
): unknown {
  if (!is_plain_object(document)) return document;
  const clone = structured_clone_json(document);
  const page = clone["page"];
  if (is_plain_object(page)) {
    walk_and_sanitize(page, sanitize);
  }
  return clone;
}

function walk_and_sanitize(
  node: Record<string, unknown>,
  sanitize: (html: string) => string,
): void {
  if (node["component"] === "nox.html") {
    const props = node["props"];
    if (is_plain_object(props) && typeof props["html"] === "string") {
      props["html"] = sanitize(props["html"]);
    }
  }
  const children = node["children"];
  if (Array.isArray(children)) {
    for (const child of children) {
      if (is_plain_object(child)) walk_and_sanitize(child, sanitize);
    }
  }
}

/**
 * Validate + optionally sanitize a landing descriptor, then plan the root
 * node with the shipped `plan_ui_node`. Allowlisted catalog ids are not
 * rejected (unbound nodes stay `kind: "node"` with `mvp_bound: false`).
 */
export function plan_landing_document(
  input: unknown,
  opts?: { sanitize?: (html: string) => string },
): NoxPageValidationResult & { root?: NoxUiRenderPlan } {
  const prepared = opts?.sanitize
    ? sanitize_page_document_html(input, opts.sanitize)
    : input;
  const check = validate_page_descriptor(prepared);
  if (check.ok === false) return check;
  return {
    ...check,
    root: plan_ui_node(check.page.page),
  };
}

//   #endregion LANDING DOCUMENT
