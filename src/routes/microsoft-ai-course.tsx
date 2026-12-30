import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Award, CalendarDays, Check, Clock, IndianRupee, MapPin, Users, Utensils, type LucideIcon } from "lucide-react";
import { Consent } from "@/components/ApplyForm";
import { readSource } from "@/components/express-interest";
import { Field, buttonClass, cardSurface } from "@/components/site";
import { FormProblem, Honeypot, useFormSubmit } from "@/hooks/use-form-submit";
import { phoneNumbers } from "@/lib/contact";
import { checkContactFields } from "@/lib/forms";
import { publicAsset } from "@/lib/public-asset";
import { PUBLIC_SITE_ORIGIN, ogUrlMeta } from "@/lib/resources";
import { cn } from "@/lib/utils";

/**
 * Unlisted registration page for the Microsoft AI course, shared only as a direct link.
 *
 * It must stay out of menus, the sitemap, llms.txt and every other page, and it tells search
 * engines not to index it. Do not also block it in robots.txt: a crawler has to be able to open
 * the page to see that instruction. Unlisted is not private: anyone with the link can open it.
 *
 * Submissions go to their own sheet tab ("interest:generative-ai-in-action-direct" in the Apps
 * Script), because the course's public form tells people to ask their institution about the fee.
 */
const FORM_SLUG = "generative-ai-in-action-direct";
/** GST is already included, so the page does not mention it. */
const FEE = "₹5,000";
const CONTACT_PHONE = phoneNumbers[0]!;
const CONTACT_EMAIL = "business@kaushalhub.in";
const TITLE = "Generative AI in Action with Microsoft Intelligent Tools";
const DESCRIPTION =
  "A hands-on day with Microsoft at FITT, IIT Delhi, for curious minds and problem-solvers from any field who want to use AI to work smarter and build faster.";

export const Route = createFileRoute("/microsoft-ai-course")({
  head: () => ({
    meta: [
      { title: "Generative AI in Action | Kaushal Hub" },
      { name: "description", content: DESCRIPTION },
      { name: "robots", content: "noindex, nofollow" },
      // Link preview when the page is shared (LinkedIn, WhatsApp).
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:image", content: `${PUBLIC_SITE_ORIGIN}/images/FITT_MS.jpg` },
      { property: "og:image:alt", content: "FITT, IIT Delhi building with the FITT and Microsoft logos" },
      ogUrlMeta("/microsoft-ai-course"),
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: `${PUBLIC_SITE_ORIGIN}/images/FITT_MS.jpg` },
    ],
  }),
  component: MicrosoftAiCourse,
});

const facts: [icon: LucideIcon, label: string, value: string][] = [
  [IndianRupee, "Program fee", FEE],
  [CalendarDays, "Duration", "1 day, in person"],
  [Clock, "Timings", "Reporting 9:30 AM, till 5 PM"],
  [MapPin, "Venue", "R&I Park, FITT, IIT Delhi"],
  [Users, "Who it’s for", "Curious minds and problem-solvers from any field"],
  [Award, "Certificate", "Joint certificate from Microsoft Elevate & FITT, IIT Delhi"],
  [Utensils, "Included", "Morning tea, afternoon meal and evening snacks"],
];

const agenda: [title: string, detail?: string][] = [
  ["Welcome and orientation"],
  [
    "Learn with Microsoft",
    "Expert-led sessions on Generative AI, the Microsoft AI ecosystem and responsible AI, then hands-on labs in GitHub Copilot and Azure AI Foundry",
  ],
  ["Lunch break and networking"],
  ["Entrepreneurship and opportunities in AI"],
  ["FITT ecosystem visit"],
  ["Questions and close"],
];

function MicrosoftAiCourse() {
  return (
    <section data-hero className="relative isolate overflow-hidden pb-14 pt-10 md:pb-20 md:pt-14">
      <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-24 h-[26rem] w-[26rem] rounded-full bg-saffron/15 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-32 h-[30rem] w-[30rem] rounded-full bg-navy/10 blur-3xl" />
      <div aria-hidden="true" className="kh-hero-dots pointer-events-none absolute inset-0" />
      <div className="container-site relative">
        {/* Program details and form: equal columns that start and end on the same lines. */}
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-12">
          <div className="flex min-w-0 flex-col">
            <p className="eyebrow kh-rise flex items-center gap-3">
              <span aria-hidden="true" className="h-px w-8 bg-saffron" />
              One-day program
            </p>
            <h1 className="h1 kh-rise mt-5 text-balance [--kh-delay:80ms]">Generative AI in Action</h1>
            <p className="kh-rise mt-3 font-serif text-[20px] leading-7 text-navy [--kh-delay:120ms] md:text-[24px] md:leading-8">
              with Microsoft Intelligent Tools
            </p>
            <p className="kh-rise mt-5 max-w-2xl text-slate [--kh-delay:160ms]">
              A hands-on day with Microsoft at FITT, IIT Delhi, for curious minds and problem-solvers from any field who
              want to use AI to work smarter and build faster.
            </p>
            <dl className="kh-rise mt-8 flex flex-1 flex-col divide-y divide-border/70 overflow-hidden rounded-3xl border border-border/80 bg-card shadow-card [--kh-delay:240ms]">
              {facts.map(([Icon, label, value]) => (
                <div key={label} className="flex flex-1 items-center gap-4 px-5 py-3.5 md:px-6">
                  <Icon className="h-5 w-5 shrink-0 text-saffron-ink" strokeWidth={1.75} aria-hidden="true" />
                  <div className="min-w-0 flex-1 sm:flex sm:items-center sm:gap-5">
                    <dt className="text-small leading-6 text-slate sm:w-24 sm:shrink-0">{label}</dt>
                    <dd className="min-w-0 font-medium leading-6 text-navy">{value}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>

          <div id="register" className={cn(cardSurface, "min-w-0 scroll-mt-28 rounded-3xl p-6 md:p-8")}>
            <InterestForm />
          </div>
        </div>

        {/* The day and the venue, on the same two columns. */}
        <div className="mt-10 grid gap-10 lg:mt-12 lg:grid-cols-2 lg:gap-12">
          <div className={cn(cardSurface, "flex min-w-0 flex-col rounded-3xl p-6 md:p-8")}>
            <h2 className="h3">How the day looks</h2>
            <ol className="mt-6 flex flex-1 flex-col">
              {agenda.map(([title, detail], index) => (
                <li key={title} className="relative flex flex-1 gap-4 pb-5 last:flex-none last:pb-0">
                  {index < agenda.length - 1 && (
                    <span aria-hidden="true" className="absolute bottom-0 left-[13.5px] top-7 w-px bg-border" />
                  )}
                  <span aria-hidden="true" className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-saffron/15 text-[13px] font-semibold text-saffron-ink">
                    {index + 1}
                  </span>
                  <span className="min-w-0 pt-0.5 font-medium leading-6 text-navy">
                    {title}
                    {detail && <span className="mt-1 block text-small font-normal leading-6 text-slate">{detail}</span>}
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <div className="flex min-w-0 flex-col gap-6">
            {/* Shown whole: cropping it would cut into the FITT and Microsoft logos. */}
            <img
              src={publicAsset("/images/FITT_MS.jpg")}
              alt="FITT, IIT Delhi building with the FITT and Microsoft logos"
              width={1400}
              height={1046}
              loading="lazy"
              className="h-auto w-full rounded-3xl shadow-card"
            />
            <div className="flex flex-1 flex-col justify-center rounded-3xl bg-tint px-6 py-5 text-navy md:px-8">
              <h2 className="font-semibold">Questions?</h2>
              <p className="mt-1 leading-7">
                Call or WhatsApp{" "}
                <a href={`tel:${CONTACT_PHONE.tel}`} className={contactLink}>{CONTACT_PHONE.display}</a>
                <br />
                Email{" "}
                <a href={`mailto:${CONTACT_EMAIL}`} className={contactLink}>{CONTACT_EMAIL}</a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const contactLink = "whitespace-nowrap font-semibold underline decoration-saffron/60 underline-offset-4 hover:decoration-saffron";

const programsOfStudy = ["B.Tech", "M.Tech", "BCA", "MCA", "Other"];
const yearsOfStudy = ["1st", "2nd", "3rd", "4th"];
const referralSources = ["Partner organisation", "College coordinator or TPO", "Social media", "Friend", "Other"];

/** The answers shown on the preview, in form order. */
const previewFields: [name: string, label: string][] = [
  ["name", "Full name"],
  ["email", "Email address"],
  ["phone", "WhatsApp number"],
  ["college", "College or university"],
  ["city", "City of institution"],
  ["rollNumber", "Enrolment / roll no."],
  ["course", "Program of study"],
  ["branch", "Branch"],
  ["yearOfStudy", "Current year"],
  ["referral", "Heard about us from"],
];

const steps = ["Your details", "Preview", "Pay fee"];

function Steps({ current }: { current: number }) {
  return (
    <ol aria-label="Registration steps" className="mb-6 flex items-center gap-2 sm:gap-3">
      {steps.map((step, index) => (
        <li key={step} aria-current={index === current ? "step" : undefined} className={cn("flex items-center gap-2 sm:gap-3", index > 0 && "flex-1")}>
          {index > 0 && <span aria-hidden="true" className={cn("h-px flex-1", index <= current ? "bg-saffron" : "bg-border")} />}
          <span
            aria-hidden="true"
            className={cn(
              "grid h-7 w-7 shrink-0 place-items-center rounded-full text-[13px] font-semibold",
              index < current ? "bg-saffron text-navy" : index === current ? "bg-navy text-primary-foreground" : "bg-tint text-slate",
            )}
          >
            {index < current ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : index + 1}
          </span>
          <span className={cn("whitespace-nowrap text-[13px]", index === current ? "font-semibold text-navy" : "text-slate max-sm:sr-only")}>{step}</span>
        </li>
      ))}
    </ol>
  );
}

/**
 * Fill in → preview → pay fee. The form stays mounted (only hidden) behind the preview, so "Edit"
 * returns to exactly what was typed and "Pay fee" submits that same form.
 *
 * Online payment is not connected yet: "Pay fee" saves the details and says that nothing was
 * charged. When the payment gateway is added, send the person to it once the details are saved.
 */
function InterestForm() {
  const { status, onSubmit, sending } = useFormSubmit("interest");
  const [preview, setPreview] = useState<Record<string, string> | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  // Campaign tags on the shared link (?ref=linkedin), read after load because the page is prerendered.
  const [source, setSource] = useState<Record<string, string>>({});
  useEffect(() => setSource(readSource()), []);

  // Each step starts at the top of the panel, with its heading announced to screen readers.
  const firstRender = useRef(true);
  const step = status === "sent" ? "sent" : preview ? "preview" : "form";
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus({ preventScroll: true });
    panelRef.current?.scrollIntoView({ block: "start" });
  }, [step]);

  if (status === "sent") {
    return (
      <div ref={panelRef} role="status" className="kh-panel scroll-mt-32 py-6 text-center">
        <span aria-hidden="true" className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-saffron/15 text-saffron-ink">
          <Check className="h-6 w-6" strokeWidth={2.25} />
        </span>
        <h2 ref={headingRef} tabIndex={-1} className="h3 mt-4 outline-none">We’ve received your details.</h2>
        <p className="mx-auto mt-3 max-w-md text-slate">
          Online payment is not open yet, so you have not been charged. Our team will contact you with the dates and how to
          pay the program fee.
        </p>
      </div>
    );
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    if (preview) {
      void onSubmit(event);
      return;
    }
    event.preventDefault();
    const form = event.currentTarget;
    checkContactFields(form);
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    setPreview(Object.fromEntries(previewFields.map(([name]) => [name, String(data.get(name) ?? "").trim()])));
  };

  return (
    <div ref={panelRef} className="scroll-mt-32">
      <Steps current={preview ? 1 : 0} />
      <h2 ref={headingRef} tabIndex={-1} className="h3 outline-none">{preview ? "Check your details" : "Register for the program"}</h2>
      <p className="mt-2 text-slate">
        {preview
          ? "Make sure everything is correct before you pay the fee."
          : "Seats are limited and allotted on a first-come, first-served basis."}
      </p>

      <form id="course-registration" hidden={preview !== null} className={cn("relative mt-6 gap-5 md:grid-cols-2 [&_select]:h-[54px]", preview ? "hidden" : "grid")} onSubmit={handleSubmit}>
        <Honeypot />
        <input type="hidden" name="program" value={TITLE} />
        <input type="hidden" name="programSlug" value={FORM_SLUG} />
        {Object.entries(source).map(([key, value]) => (
          <input key={key} type="hidden" name={key} value={value} />
        ))}
        <div className="md:col-span-2">
          <Field label="Full name (as on college ID)" name="name" required autoComplete="name" />
        </div>
        <div className="md:col-span-2">
          <Field label="Email address (for updates and your certificate)" name="email" type="email" required autoComplete="email" />
        </div>
        <Field label="WhatsApp number" name="phone" type="tel" required autoComplete="tel" />
        <Field label="Enrolment or roll number" name="rollNumber" required placeholder="As on college ID" />
        <Field label="College or university" name="college" required autoComplete="organization" />
        <Field label="City of your institution" name="city" required />
        <Field label="Program of study" name="course" as="select" required options={programsOfStudy} />
        <Field label="Branch or specialisation" name="branch" required placeholder="e.g. CSE" />
        <Field label="Current year of study" name="yearOfStudy" as="select" required options={yearsOfStudy} />
        <Field label="How did you find us?" name="referral" as="select" required options={referralSources} />
        <Consent label="I consent to being contacted about this program by WhatsApp, phone and email." />
        <div className="md:col-span-2">
          <button type="submit" className={buttonClass("primary", "w-full")}>
            Preview Your Details
          </button>
        </div>
      </form>

      {preview && (
        <div className="kh-panel mt-6">
          <dl className="divide-y divide-border/70 rounded-2xl border border-border/80">
            {previewFields.map(
              ([name, label]) =>
                preview[name] && (
                  <div key={name} className="px-4 py-3 sm:flex sm:gap-6 sm:px-5">
                    <dt className="text-small leading-6 text-slate sm:w-36 sm:shrink-0">{label}</dt>
                    <dd className="min-w-0 whitespace-pre-wrap break-words font-medium leading-6 text-navy">{preview[name]}</dd>
                  </div>
                ),
            )}
          </dl>
          <div className="mt-4 flex items-center justify-between gap-4 rounded-2xl bg-tint px-4 py-4 sm:px-5">
            <span className="font-medium text-navy">Program fee</span>
            <span className="font-serif text-[26px] leading-8 text-navy">{FEE}</span>
          </div>
          <div className="mt-5 space-y-4">
            <FormProblem status={status} fallback={`You can also write to ${CONTACT_EMAIL} or call ${CONTACT_PHONE.display}.`} />
            <div className="flex flex-col-reverse gap-3 sm:flex-row">
              <button type="button" disabled={sending} onClick={() => setPreview(null)} className={buttonClass("secondary", "sm:w-40")}>
                Edit Details
              </button>
              <button
                type="submit"
                form="course-registration"
                disabled={sending}
                aria-busy={sending}
                className={buttonClass("primary", "flex-1 disabled:cursor-wait disabled:opacity-80")}
              >
                {sending ? "Please wait…" : "Pay Fee"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
