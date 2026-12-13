import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { DuplicateEmailToast, isDuplicateEmailApiError } from "../app/components/associates/AddAssociateForm";

describe("duplicate-email notification", () => {
  it("recognizes the duplicate-email API error code", () => {
    expect(isDuplicateEmailApiError({ code: "EMAIL_ALREADY_EXISTS" })).toBe(true);
    expect(isDuplicateEmailApiError({ code: "ACCOUNT_CREATION_FAILED" })).toBe(false);
  });

  it("renders as a dismissible, fixed-position alert popup", () => {
    const html = renderToStaticMarkup(createElement(DuplicateEmailToast, {
      message: "An account with this email already exists. Check the email and try again.",
      onDismiss: vi.fn(),
    }));

    expect(html).toContain('role="alert"');
    expect(html).toContain("fixed");
    expect(html).toContain("An account with this email already exists. Check the email and try again.");
    expect(html).toContain('aria-label="Dismiss notification"');
  });
});
