import { describe, expect, it } from "vitest";
import { addInvitationSponsorFallback, getInvitationSponsorLabel } from "../app/lib/invitation-sponsor";

describe("invitation sponsor display", () => {
  it("prefers sponsor details returned by invitation validation", () => {
    expect(getInvitationSponsorLabel({ display_name: "Validated Sponsor", associate_rank: "SPA" }, "Link Sponsor", "PA"))
      .toBe("Validated Sponsor (SPA)");
  });

  it("uses sponsor name and rank from the joining link when validation omits them", () => {
    expect(getInvitationSponsorLabel(undefined, "MANISHA", "SPA")).toBe("MANISHA (SPA)");
  });

  it("adds fallback details to the invitation URL without changing the token", () => {
    const url = addInvitationSponsorFallback("https://crm.example/invitation?token=invite-token", { name: "Manisha Rao", rank: "SPA" });
    const parsed = new URL(url);
    expect(parsed.searchParams.get("token")).toBe("invite-token");
    expect(parsed.searchParams.get("sponsorName")).toBe("Manisha Rao");
    expect(parsed.searchParams.get("sponsorRank")).toBe("SPA");
  });

  it("returns null when no sponsor details are available", () => {
    expect(getInvitationSponsorLabel(null, null, null)).toBeNull();
  });
});
