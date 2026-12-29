export type AutocaptureEventName = "click" | "change" | "submit";

export type AutocaptureElementName =
  "a" | "button" | "form" | "input" | "select" | "textarea" | "label";

export const AUTOCAPTURE_PRIVATE_SELECTORS = [
  ".ph-no-capture",
  ".ph-no-autocapture",
  "[data-ph-no-capture]",
  "[data-ph-no-autocapture]",
  "[data-private]",
];

export const AUTOCAPTURE_PRIVATE_ATTRIBUTES = ["aria-label", "title"];

export const AUTOCAPTURE_OPTIONS = {
  dom_event_allowlist: ["click"] as AutocaptureEventName[],
  element_allowlist: ["a", "button"] as AutocaptureElementName[],
  css_selector_ignorelist: [...AUTOCAPTURE_PRIVATE_SELECTORS],
  element_attribute_ignorelist: [...AUTOCAPTURE_PRIVATE_ATTRIBUTES],
};

export const PRIVATE_TEXT_SELECTOR = ".ph-mask";

export const maskPrivateAttribute = (name: string, value: string): string =>
  AUTOCAPTURE_PRIVATE_ATTRIBUTES.includes(name) ? "***" : value;

export const SESSION_RECORDING_OPTIONS = {
  maskAllInputs: true,
  maskTextSelector: PRIVATE_TEXT_SELECTOR,
  blockClass: "ph-no-capture",
  maskAttributeFn: maskPrivateAttribute,
};
