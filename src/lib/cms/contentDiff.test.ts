import { describe, expect, it } from "vitest";
import { createSeedContent } from "./seed";
import { buildCmsContentDiff, isSiteContentDirty, pickSiteContentSlice } from "./contentDiff";

describe("contentDiff", () => {
  it("detects dirty site content and ignores car lists for dirty check equality of slices", () => {
    const base = createSeedContent();
    const next = {
      ...base,
      hero: { ...base.hero, headline: "Новый заголовок" },
      cars: [],
    };
    expect(isSiteContentDirty(base, next)).toBe(true);
    expect(pickSiteContentSlice(base).hero.headline).not.toBe(next.hero.headline);
  });

  it("builds human-readable field diffs", () => {
    const before = createSeedContent();
    const after = {
      ...before,
      siteSettings: { ...before.siteSettings, phone: "+375 29 000 00 00", chatEnabled: false },
      hero: { ...before.hero, headline: "Другой заголовок" },
    };
    const changes = buildCmsContentDiff(before, after);
    expect(changes.some((item) => item.path === "siteSettings.phone")).toBe(true);
    expect(changes.some((item) => item.path === "hero.headline")).toBe(true);
    expect(changes.find((item) => item.path === "siteSettings.chatEnabled")?.after).toBe("нет");
  });

  it("returns empty diff when site content is unchanged", () => {
    const content = createSeedContent();
    expect(buildCmsContentDiff(content, { ...content, cars: [] })).toEqual([]);
  });
});
