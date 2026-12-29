import { describe, expect, it } from "vitest";
import {
  AUTOCAPTURE_OPTIONS,
  AUTOCAPTURE_PRIVATE_ATTRIBUTES,
  AUTOCAPTURE_PRIVATE_SELECTORS,
  SESSION_RECORDING_OPTIONS,
  maskPrivateAttribute,
} from "@/lib/analytics-privacy";

describe("autocapture privacy", () => {
  it("captures only clicks on links and buttons", () => {
    expect(AUTOCAPTURE_OPTIONS.dom_event_allowlist).toEqual(["click"]);
    expect(AUTOCAPTURE_OPTIONS.element_allowlist).toEqual(["a", "button"]);
  });

  it("never captures typed values, selects or form submissions", () => {
    expect(AUTOCAPTURE_OPTIONS.dom_event_allowlist).not.toContain("change");
    expect(AUTOCAPTURE_OPTIONS.dom_event_allowlist).not.toContain("submit");
    expect(AUTOCAPTURE_OPTIONS.element_allowlist).not.toContain("input");
    expect(AUTOCAPTURE_OPTIONS.element_allowlist).not.toContain("textarea");
    expect(AUTOCAPTURE_OPTIONS.element_allowlist).not.toContain("select");
    expect(AUTOCAPTURE_OPTIONS.element_allowlist).not.toContain("form");
  });

  it("ignores clicks inside private regions", () => {
    expect(AUTOCAPTURE_OPTIONS.css_selector_ignorelist).toEqual(AUTOCAPTURE_PRIVATE_SELECTORS);
    expect(AUTOCAPTURE_OPTIONS.css_selector_ignorelist).toContain(".ph-no-capture");
    expect(AUTOCAPTURE_OPTIONS.css_selector_ignorelist).toContain("[data-private]");
  });

  it("drops descriptive attributes that can hold names", () => {
    expect(AUTOCAPTURE_OPTIONS.element_attribute_ignorelist).toEqual(
      AUTOCAPTURE_PRIVATE_ATTRIBUTES,
    );
    expect(AUTOCAPTURE_OPTIONS.element_attribute_ignorelist).toEqual(
      expect.arrayContaining(["aria-label", "title"]),
    );
  });
});

describe("session recording privacy", () => {
  it("masks every input, private text and aria labels", () => {
    expect(SESSION_RECORDING_OPTIONS.maskAllInputs).toBe(true);
    expect(SESSION_RECORDING_OPTIONS.maskTextSelector).toBe(".ph-mask");
    expect(SESSION_RECORDING_OPTIONS.blockClass).toBe("ph-no-capture");
    expect(maskPrivateAttribute("aria-label", "Zaproś teraz: Anna Kowalska")).toBe("***");
    expect(maskPrivateAttribute("title", "Profil Anny")).toBe("***");
    expect(maskPrivateAttribute("href", "#/oferty")).toBe("#/oferty");
  });
});
