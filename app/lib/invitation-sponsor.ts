type InvitationSponsor = { display_name?: string | null; associate_rank?: string | null } | null | undefined;
type SponsorFallback = { name: string; rank?: string | null } | null | undefined;

export function getInvitationSponsorLabel(apiSponsor: InvitationSponsor, fallbackName: string | null, fallbackRank: string | null): string | null {
  const name = apiSponsor?.display_name?.trim() || fallbackName?.trim() || "";
  if (!name) return null;
  const rank = apiSponsor?.associate_rank?.trim() || fallbackRank?.trim() || "";
  return rank ? `${name} (${rank})` : name;
}

export function addInvitationSponsorFallback(invitationUrl: string, sponsor: SponsorFallback): string {
  if (!sponsor) return invitationUrl;
  const url = new URL(invitationUrl);
  if (sponsor.name.trim()) url.searchParams.set("sponsorName", sponsor.name.trim());
  if (sponsor.rank?.trim()) url.searchParams.set("sponsorRank", sponsor.rank.trim());
  return url.toString();
}

export function addInvitationRegistrationIdFallback(invitationUrl: string, registrationId: string): string {
  const url = new URL(invitationUrl);
  url.searchParams.set("registrationId", registrationId);
  return url.toString();
}
