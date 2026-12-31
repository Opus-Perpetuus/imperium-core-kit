import { describe, expect, test } from "bun:test";
import { leaf_segment_is_reserved, RESERVED_LEAF_SEGMENTS } from "../src/kirlet/manifest.ts";

describe("segmentos reservados de una hoja", () => {
  test("tienda ya no está reservado; admin sigue siéndolo", () => {
    expect(leaf_segment_is_reserved("tienda")).toBe(false);
    expect(RESERVED_LEAF_SEGMENTS).not.toContain("tienda");
    expect(leaf_segment_is_reserved("admin")).toBe(true);
    expect(leaf_segment_is_reserved("login")).toBe(true);
  });
});
