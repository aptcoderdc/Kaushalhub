/**
 * City and state for an Indian PIN code, from India Post's public directory (no key needed; only
 * the six digits are sent). Returns null when the code is unknown or the service can't be reached,
 * so the person can always type the city themselves.
 */
export type PincodePlace = { city: string; state: string };

/** India Post lists districts; these are the ones people know by their city's name. */
const cityByDistrict: Record<string, string> = {
  "Gautam Buddha Nagar": "Noida",
  Bangalore: "Bengaluru",
  "Bangalore Rural": "Bengaluru",
  Ernakulam: "Kochi",
  Khorda: "Bhubaneswar",
  Khordha: "Bhubaneswar",
  "Kamrup Metropolitan": "Guwahati",
  Kamrup: "Guwahati",
  Gurgaon: "Gurugram",
  "Rangareddy": "Hyderabad",
  "K.V.Rangareddy": "Hyderabad",
  Allahabad: "Prayagraj",
  Mysore: "Mysuru",
};

export const isPincode = (value: string) => /^[1-9]\d{5}$/.test(value);

type PostalResponse = { Status?: string; PostOffice?: { District?: string; State?: string }[] | null }[];

export function placeFromPostal(data: PostalResponse): PincodePlace | null {
  const office = data?.[0]?.PostOffice?.[0];
  const district = office?.District?.trim();
  const state = office?.State?.trim() ?? "";
  if (!district) return null;
  if (state === "Delhi") return { city: "Delhi", state };
  return { city: cityByDistrict[district] ?? district, state };
}

export async function lookupPincode(pincode: string, signal?: AbortSignal): Promise<PincodePlace | null> {
  try {
    const response = await fetch(`https://api.postalpincode.in/pincode/${pincode}`, signal ? { signal } : {});
    return response.ok ? placeFromPostal((await response.json()) as PostalResponse) : null;
  } catch {
    return null;
  }
}
