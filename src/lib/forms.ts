/**
 * Website form submissions (Contact, Join the Community and course Express Interest).
 *
 * Every form posts to one Google Apps Script web app, which writes a row to the matching tab of
 * the Kaushal Hub Google Sheet. The request is sent as `application/x-www-form-urlencoded`, a
 * "simple" request, so the browser does not need a CORS preflight that Apps Script cannot answer.
 *
 * If FORMS_ENDPOINT is ever emptied, submissions are not sent anywhere and the forms say so plainly.
 */
import { REGISTRATION_SLUG } from "@/lib/microsoft-course";

/**
 * The Apps Script web app URL (ends in `/exec`). Public by design: it only accepts form posts.
 * After editing the script, redeploy as a new version of the same deployment so this URL stays
 * the same. VITE_FORMS_ENDPOINT can override it for local testing.
 */
export const FORMS_ENDPOINT: string =
  import.meta.env["VITE_FORMS_ENDPOINT"] ??
  "https://script.google.com/macros/s/AKfycbx9LlpjGMhMv1y4-ENAP4ysSczLIFL2qMz6VG2f8i6CTWMEkJCRX5iX61GyV1O9JqE/exec";

export type FormKind = "contact" | "community" | "interest";

/**
 * Forms whose Apps Script handling is live. Set one to false to take that form offline (it then
 * says submissions aren't switched on). Express Interest needs the script version with the
 * per-course tabs ("Microsoft AI Course", "Young Founders Program") deployed.
 */
const BACKEND_READY: Record<FormKind, boolean> = { contact: true, community: true, interest: true };

/** Hidden field only bots fill in. Named like a real field so they take the bait. */
export const HONEYPOT_FIELD = "company_website";
/** A person needs at least this long to fill in a form; anything faster is treated as a bot. */
const MIN_FILL_MS = 2000;
const MAX_FIELD_LENGTH = 5000;

/** name@domain.tld: stricter than the browser's own check, which accepts "name@domain". */
export function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(value.trim());
}

/**
 * An Indian mobile number as its 10 digits, or null. Accepts spaces, dashes, a leading 0 or
 * +91 / 91, e.g. "+91 98765 43210", "098765-43210", "9876543210".
 */
export function mobileDigits(value: string) {
  let digits = value.replace(/[\s\-()]/g, "");
  if (!/^\+?\d+$/.test(digits)) return null;
  digits = digits.replace(/^\+/, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

/**
 * Marks email and phone fields that look wrong, so the browser's own "please fix this" bubble
 * stops the submission and points at the field. Returns false if anything is invalid.
 */
export function checkContactFields(form: HTMLFormElement) {
  for (const field of Array.from(form.querySelectorAll<HTMLInputElement>('input[type="email"], input[type="tel"]'))) {
    field.setCustomValidity(contactFieldError(field.type, field.value));
  }
  return form.checkValidity();
}

/** The warning for an email or phone value, or "" when it's fine (or still empty). */
export function contactFieldError(type: string, value: string) {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (type === "email") return isValidEmail(trimmed) ? "" : "Please enter a valid email address, e.g. name@example.com.";
  if (type === "tel") return mobileDigits(trimmed) ? "" : "Please enter a valid 10-digit mobile number.";
  return "";
}

export class FormNotConnectedError extends Error {
  constructor() {
    super("Form submissions are not connected yet.");
  }
}

/**
 * Sends a form. Resolves when the submission was stored; throws FormNotConnectedError before the
 * backend is configured and a plain Error when sending fails. Bot submissions resolve silently
 * without being sent, so bots get no signal to retry.
 */
export async function submitForm(kind: FormKind, form: HTMLFormElement, startedAt: number) {
  const data = new FormData(form);
  const honeypot = data.get(HONEYPOT_FIELD);
  if ((typeof honeypot === "string" && honeypot.trim() !== "") || Date.now() - startedAt < MIN_FILL_MS) return;

  if (!FORMS_ENDPOINT || !BACKEND_READY[kind]) throw new FormNotConnectedError();

  const body = new URLSearchParams();
  body.set("formType", kind);
  body.set("page", window.location.pathname + window.location.search);
  for (const [name, value] of data) {
    if (name === HONEYPOT_FIELD || typeof value !== "string") continue;
    // Phone numbers are sent in one consistent format: +91 98765 43210.
    const digits = name === "phone" ? mobileDigits(value) : null;
    const clean = digits ? `+91 ${digits.slice(0, 5)} ${digits.slice(5)}` : value.trim();
    body.append(name, clean.slice(0, MAX_FIELD_LENGTH));
  }

  let { response, result } = await send(body);
  if (result?.error === "Unknown form." && body.get("programSlug") === REGISTRATION_SLUG) {
    ({ response, result } = await send(asEarlierInterestForm(body)));
  }
  if (!response.ok || !result?.ok) throw new Error(result?.error ?? `Submission failed (${response.status})`);
}

async function send(body: URLSearchParams) {
  const response = await fetch(FORMS_ENDPOINT, { method: "POST", body });
  const result = (await response.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
  return { response, result };
}

/**
 * Until the Apps Script with the registration tab is deployed, it answers "Unknown form." So that
 * nobody's registration is lost, it is then saved in the course's earlier tab ("Microsoft AI
 * Course"), with the answers that tab has no column for kept together under the question.
 */
function asEarlierInterestForm(body: URLSearchParams) {
  const earlier = new URLSearchParams(body);
  earlier.set("programSlug", "generative-ai-in-action");
  const extras = [["branch", "Branch"], ["pincode", "PIN code"], ["state", "State"], ["referral", "Found us through"]] as const;
  earlier.set("question", ["Registration form", ...extras.map(([name, label]) => `${label}: ${body.get(name) ?? ""}`)].join(" · "));
  return earlier;
}

/** Contact form enquiry types. `key` is what pages pass as `/contact?interest=<key>` to preselect one. */
export const enquiryTypes = [
  { key: "general", label: "General enquiry" },
  { key: "experience-to-enterprise", label: "Experience to Enterprise (12-week program)" },
  { key: "entrepreneurship-for-school-students", label: "Junior Founders Program (school students)" },
  { key: "entrepreneurship-for-undergraduates", label: "Young Founders Program (college students)" },
  { key: "generative-ai-in-action", label: "Microsoft AI Course (Generative AI in Action)" },
  { key: "partnership", label: "Partnership or collaboration" },
  { key: "institutional", label: "Institutional or corporate enquiry" },
  { key: "media", label: "Media or other enquiry" },
] as const;

export type EnquiryKey = (typeof enquiryTypes)[number]["key"];

export function enquiryLabel(key: string | undefined) {
  return enquiryTypes.find((type) => type.key === key)?.label;
}
