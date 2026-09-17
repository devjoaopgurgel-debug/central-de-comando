import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const styles = readFileSync(
  fileURLToPath(new URL("./globals.css", import.meta.url)),
  "utf8",
);

describe("movimento acessível", () => {
  it("mantém transições curtas e respeita prefers-reduced-motion", () => {
    expect(styles).toContain("animation: panel-enter 180ms ease-out both");
    expect(styles).toContain("@media (prefers-reduced-motion: reduce)");
    expect(styles).toContain("animation-duration: 0.01ms !important");
  });
});
