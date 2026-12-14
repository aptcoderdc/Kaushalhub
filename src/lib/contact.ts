/** Kaushal Hub's phone numbers, in the order the site shows them. WhatsApp uses its own number (whatsapp-contact.tsx). */
export const phoneNumbers = [
  { display: "+91 93197 06153", tel: "+919319706153" },
  { display: "+91 93184 97057", tel: "+919318497057" },
] as const;

/** Both numbers in running text, e.g. "call +91 93197 06153 or +91 93184 97057". */
export const PHONE_TEXT = phoneNumbers.map((phone) => phone.display).join(" or ");
