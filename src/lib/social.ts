/** Verified official social profiles. Add a URL here only once the profile exists. */
export const socialProfileUrls = {
  LinkedIn: "https://www.linkedin.com/company/kaushal-hub/",
} as const satisfies Partial<Record<"Facebook" | "LinkedIn" | "Instagram" | "YouTube", string>>;

/**
 * SNN Eduworld's brands, shown quietly in the footer and listed in the Organization structured
 * data so search engines connect the sister sites. `url` is each site's own canonical address;
 * the current site (Kaushal Hub) has none, so it is shown as plain text, not a self-link.
 */
export const snnBrands: { name: string; url?: string }[] = [
  { name: "APTCODER", url: "https://aptcoder.com/" },
  { name: "Kaushal Hub" },
  { name: "Edubate", url: "https://www.edubate.in/" },
];
