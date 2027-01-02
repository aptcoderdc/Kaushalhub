import { Fragment, useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { Building2, Check, Coffee, FileText, Laptop, MessageCircleQuestion, Presentation, Rocket, Utensils, type LucideIcon } from "lucide-react";
import { Consent } from "@/components/ApplyForm";
import { readSource } from "@/components/express-interest";
import { Field, buttonClass, cardSurface, inputCls } from "@/components/site";
import { FormProblem, Honeypot, useFormSubmit } from "@/hooks/use-form-submit";
import { PHONE_TEXT, phoneNumbers } from "@/lib/contact";
import { checkContactFields } from "@/lib/forms";
import {
  COURSE_BROCHURE_URL,
  COURSE_FEE,
  COURSE_FEE_NOTE,
  COURSE_REGULAR_FEE,
  COURSE_TITLE,
  REGISTRATION_SLUG,
  SEATS_NOTE,
  courseAgenda,
  programsOfStudy,
  referralSources,
  yearsOfStudy,
} from "@/lib/microsoft-course";
import { isPincode, lookupPincode } from "@/lib/pincode";
import { publicAsset } from "@/lib/public-asset";
import { cn } from "@/lib/utils";

/** The regular fee crossed out, then the fee people pay. */
export function CoursePrice({ note, className }: { note?: boolean; className?: string }) {
  return (
    <span className={cn("inline-flex flex-wrap items-baseline gap-x-2", className)}>
      {COURSE_REGULAR_FEE && (
        <s className="font-normal text-slate decoration-saffron-ink/70">
          <span className="sr-only">Regular fee </span>
          {COURSE_REGULAR_FEE}
        </s>
      )}
      <span>
        {COURSE_REGULAR_FEE && <span className="sr-only">Fee now </span>}
        {COURSE_FEE}
      </span>
      {note && <span className="font-sans text-[13px] font-normal text-slate">{COURSE_FEE_NOTE}</span>}
    </span>
  );
}

/**
 * Opens the program brochure in a new tab. Without a link yet it is left out of the live site, and
 * shown as an inactive placeholder on the local development site only.
 */
export function CourseBrochureLink({ className }: { className?: string }) {
  const content = <><FileText className="h-4 w-4 shrink-0" aria-hidden="true" />View Brochure</>;
  if (!COURSE_BROCHURE_URL) {
    if (!import.meta.env.DEV) return null;
    return (
      <span className={buttonClass("secondary", cn("cursor-not-allowed gap-2 border-dashed", className))} title="Only visible locally until COURSE_BROCHURE_URL is set">
        {content}
      </span>
    );
  }
  return (
    <a
      href={/^https?:/.test(COURSE_BROCHURE_URL) ? COURSE_BROCHURE_URL : publicAsset(COURSE_BROCHURE_URL)}
      target="_blank"
      rel="noopener noreferrer"
      className={buttonClass("secondary", cn("gap-2", className))}
    >
      {content}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

/** The day, step by step, as a single timeline. Also lists what each session covers. */
export function CourseAgenda() {
  return (
    <ol className="flex flex-1 flex-col">
      {courseAgenda.map((item, index) => (
        <li key={item.title} className="relative flex flex-1 gap-4 pb-6 last:flex-none last:pb-0">
          {index < courseAgenda.length - 1 && <span aria-hidden="true" className="absolute bottom-0 left-[13.5px] top-7 w-px bg-border" />}
          <StepNumber>{index + 1}</StepNumber>
          <div className="min-w-0 pt-0.5">
            <h3 className="!font-sans text-[16px] font-semibold leading-6 text-navy">{item.title}</h3>
            <p className="mt-1 text-[15px] leading-6 text-slate">{item.detail}</p>
            {item.topics && (
              <ul className="mt-2 space-y-1.5">
                {item.topics.map(([name, covers]) => (
                  <li key={name} className="flex gap-2.5 text-small leading-6 text-slate">
                    <span aria-hidden="true" className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-saffron" />
                    <span><span className="font-medium text-ink">{name}:</span> {covers}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

const agendaIcons: LucideIcon[] = [Coffee, Presentation, Laptop, Utensils, Rocket, Building2, MessageCircleQuestion];

/**
 * The day as one compact timeline: left to right on laptops, top to bottom on smaller screens.
 *
 * As it scrolls into view a saffron line runs from step to step and lights up each icon. Laptops
 * show all steps at once, so they follow one another on a delay; on phones each step plays as it
 * is reached. Without JavaScript, with reduced motion, or when the timeline is already on screen,
 * everything is simply shown in its final state.
 */
export function CourseAgendaTimeline() {
  const listRef = useRef<HTMLOListElement>(null);
  // null: no animation, final state. Otherwise, which steps have been reached.
  const [reached, setReached] = useState<boolean[] | null>(null);

  useEffect(() => {
    const list = listRef.current;
    if (!list || !("IntersectionObserver" in window)) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    if (list.getBoundingClientRect().top < window.innerHeight) return;

    const steps = Array.from(list.children);
    setReached(steps.map(() => false));
    const observer = new IntersectionObserver(
      (entries) => {
        const seen = entries.filter((entry) => entry.isIntersecting || entry.boundingClientRect.top < 0);
        if (!seen.length) return;
        seen.forEach((entry) => observer.unobserve(entry.target));
        const indexes = seen.map((entry) => steps.indexOf(entry.target));
        setReached((current) => current && current.map((value, index) => value || indexes.includes(index)));
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.2 },
    );
    steps.forEach((step) => observer.observe(step));
    return () => observer.disconnect();
  }, []);

  const last = courseAgenda.length - 1;
  return (
    <ol ref={listRef} className={cn(cardSurface, "grid rounded-2xl p-5 sm:p-6 lg:grid-cols-7 lg:gap-x-5 lg:py-7")}>
      {courseAgenda.map(({ title, brief }, index) => {
        const Icon = agendaIcons[index] ?? Check;
        return (
          <li
            key={title}
            data-step={reached ? (reached[index] ? "on" : "off") : undefined}
            style={{ "--step-delay": `${index * 190}ms` } as CSSProperties}
            className="kh-step group relative flex min-w-0 gap-4 pb-5 last:pb-0 lg:flex-col lg:gap-3.5 lg:pb-0"
          >
            {index < last && (
              <span aria-hidden="true" className="absolute bottom-0 left-[21px] top-11 w-0.5 overflow-hidden bg-border lg:-right-5 lg:bottom-auto lg:left-11 lg:top-[21px] lg:h-0.5 lg:w-auto">
                <span className="kh-step-line block h-full w-full bg-saffron" />
              </span>
            )}
            <span
              aria-hidden="true"
              className="kh-step-icon relative grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-saffron bg-[color-mix(in_oklab,var(--color-saffron)_14%,var(--color-card))] text-saffron-ink group-hover:border-navy group-hover:bg-navy group-hover:text-primary-foreground"
            >
              <Icon className="h-5 w-5" strokeWidth={1.75} />
            </span>
            <div className="kh-step-text min-w-0 flex-1 max-sm:pt-0.5 sm:max-lg:grid sm:max-lg:grid-cols-2 sm:max-lg:items-center sm:max-lg:gap-6">
              <div>
              <p className="text-[12px] font-semibold uppercase leading-4 tracking-[0.1em] text-saffron-ink">
                {index === 0 ? "9:30 AM" : index === last ? "Till 5 PM" : `Step ${index + 1}`}
              </p>
              <h3 className="mt-1 text-balance font-serif text-[17px] leading-[22px] text-navy">
                {/* Keeps "Hands-on" from splitting at its hyphen in a narrow column. */}
                {(brief.title ?? title).split(" ").map((word, i) => <Fragment key={word}>{i > 0 && " "}<span className="whitespace-nowrap">{word}</span></Fragment>)}
              </h3>
              </div>
              <p className="mt-1 text-[14px] leading-[21px] text-slate sm:max-lg:mt-0 sm:max-lg:text-[15px]">{brief.detail}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function StepNumber({ children }: { children: number }) {
  return (
    <span aria-hidden="true" className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-saffron/15 text-[13px] font-semibold text-saffron-ink">
      {children}
    </span>
  );
}

/** What participants leave with, what happens once the form is sent, and who to ask. Sits beside the form. */
export function AfterRegistering({ className }: { className?: string }) {
  const [callNumber] = phoneNumbers;
  const link = "whitespace-nowrap font-semibold text-navy underline decoration-saffron/60 underline-offset-4 hover:decoration-saffron";
  const lists = [
    {
      title: "What you take away",
      items: [
        "Hands-on practice with real Microsoft AI tools",
        "A clear sense of which AI tool suits which task",
        "New contacts and a look inside FITT, IIT Delhi",
      ],
    },
    { title: "After you register", items: ["You get an email confirming the details you sent", "Our team contacts you with the dates and next steps"] },
  ];
  return (
    <div className={cn(cardSurface, "flex flex-col justify-between gap-5 rounded-3xl p-6 md:p-8", className)}>
      {lists.map(({ title, items }) => (
        <div key={title}>
          <h3 className="h4 font-serif text-navy">{title}</h3>
          <ul className="mt-3 space-y-2.5 text-[15px] leading-6 text-slate">
            {items.map((text) => (
              <li key={text} className="flex gap-3">
                <Check className="mt-1 h-4 w-4 shrink-0 text-saffron-ink" strokeWidth={2.5} aria-hidden="true" />
                {text}
              </li>
            ))}
          </ul>
        </div>
      ))}
      <div className="border-t border-border/70 pt-5">
        <h3 className="h4 font-serif text-navy">Questions?</h3>
        <ul className="mt-3 space-y-1.5 text-[15px] leading-6 text-slate">
          <li>Call <a href={`tel:${callNumber.tel}`} className={link}>{callNumber.display}</a></li>
          <li>Email <a href="mailto:business@kaushalhub.in" className={link}>business@kaushalhub.in</a></li>
        </ul>
      </div>
    </div>
  );
}

/** A past participant's certificate with the name replaced and marked as a sample. */
export function SampleCertificate() {
  return (
    <figure className={cn(cardSurface, "overflow-hidden rounded-3xl p-3")}>
      <img
        src={publicAsset("/images/microsoft-ai-sample-certificate.jpg")}
        alt="Sample certificate of participation with the FITT, IIT Delhi and Microsoft Elevate logos"
        width={1562}
        height={1104}
        loading="lazy"
        className="h-auto w-full rounded-2xl border border-border/70"
      />
      <figcaption className="px-3 pb-2 pt-4">
        <span className="block font-semibold text-navy">Your certificate of participation</span>
        <span className="mt-1 block text-small leading-6 text-slate">
          Issued jointly by Microsoft Elevate and FITT, IIT Delhi. Sample shown; the final design may vary.
        </span>
      </figcaption>
    </figure>
  );
}

/** PIN code that fills in the city. The city stays editable, and a typed city is never overwritten. */
function PincodeAndCity({ onState }: { onState: (state: string) => void }) {
  const [hint, setHint] = useState("");
  const cityRef = useRef<HTMLDivElement>(null);
  const autoFilled = useRef("");
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);

  const onPincode = async (input: HTMLInputElement) => {
    input.value = input.value.replace(/\D/g, "").slice(0, 6);
    const pincode = input.value;
    input.setCustomValidity(!pincode || isPincode(pincode) ? "" : "Please enter a valid 6-digit PIN code.");
    request.current?.abort();
    onState("");
    setHint("");
    const city = cityRef.current?.querySelector("input");
    if (city && city.value === autoFilled.current) city.value = "";
    autoFilled.current = "";
    if (!isPincode(pincode)) return;

    const controller = new AbortController();
    request.current = controller;
    const timeout = window.setTimeout(() => controller.abort(), 8000);
    setHint("Finding your city…");
    const place = await lookupPincode(pincode, controller.signal);
    window.clearTimeout(timeout);
    if (request.current !== controller) return; // a newer PIN code replaced this one
    if (!place) return setHint("We couldn’t find this PIN code. Please type the city.");
    onState(place.state);
    if (city && !city.value.trim()) {
      city.value = place.city;
      autoFilled.current = place.city;
    }
    setHint(`${place.city}, ${place.state}`.replace(/^(.+), \1$/, "$1"));
  };

  return (
    <>
      <label className="block">
        <span className="text-small font-medium text-ink">PIN code of your institution *</span>
        <input
          name="pincode"
          required
          inputMode="numeric"
          maxLength={6}
          placeholder="6-digit PIN code"
          aria-describedby="pincode-hint"
          onInput={(event) => void onPincode(event.currentTarget)}
          className={inputCls}
        />
        <span id="pincode-hint" role="status" className={cn("text-[13px] leading-5 text-slate", hint && "mt-1.5 block")}>{hint}</span>
      </label>
      <div ref={cityRef}>
        <Field label="City of your institution" name="city" required placeholder="Fills in from PIN code" />
      </div>
    </>
  );
}

/** The answers shown on the preview, in form order. */
const previewFields: [name: string, label: string][] = [
  ["name", "Full name"],
  ["email", "Email address"],
  ["phone", "WhatsApp number"],
  ["college", "College or university"],
  ["pincode", "PIN code"],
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
export function CourseRegistrationForm() {
  const { status, onSubmit, sending } = useFormSubmit("interest");
  const [preview, setPreview] = useState<Record<string, string> | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  /** State found from the PIN code, saved with the city. */
  const [region, setRegion] = useState("");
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
      <div ref={panelRef} role="status" className="kh-panel scroll-mt-10 py-6 text-center">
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
    <div ref={panelRef} className="scroll-mt-10">
      <Steps current={preview ? 1 : 0} />
      <h2 ref={headingRef} tabIndex={-1} className="h3 outline-none">{preview ? "Check your details" : "Register for the program"}</h2>
      <p className="mt-2 text-slate">
        {preview
          ? "Make sure everything is correct before you pay the fee."
          : SEATS_NOTE}
      </p>

      <form id="course-registration" hidden={preview !== null} className={cn("relative mt-6 gap-5 md:grid-cols-2 [&_select]:h-[54px]", preview ? "hidden" : "grid")} onSubmit={handleSubmit}>
        <Honeypot />
        <input type="hidden" name="program" value={COURSE_TITLE} />
        <input type="hidden" name="programSlug" value={REGISTRATION_SLUG} />
        {Object.entries(source).map(([key, value]) => (
          <input key={key} type="hidden" name={key} value={value} />
        ))}
        <Field label="Full name (as on college ID)" name="name" required autoComplete="name" />
        <Field label="Email (for your certificate)" name="email" type="email" required autoComplete="email" />
        <Field label="WhatsApp number" name="phone" type="tel" required autoComplete="tel" />
        <Field label="Enrolment or roll number" name="rollNumber" required placeholder="As on college ID" />
        <div className="md:col-span-2">
          <Field label="College or university" name="college" required autoComplete="organization" />
        </div>
        <PincodeAndCity onState={setRegion} />
        <input type="hidden" name="state" value={region} />
        <Field label="Program of study" name="course" as="select" required options={programsOfStudy} />
        <Field label="Branch or specialisation" name="branch" required placeholder="e.g. CSE, Finance" />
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
          <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-tint px-4 py-4 sm:px-5">
            <span className="text-navy">
              <span className="block font-medium">Program fee</span>
              <span className="block text-small leading-5 text-slate">{COURSE_FEE_NOTE}</span>
            </span>
            <CoursePrice className="shrink-0 !flex-nowrap font-serif text-[24px] sm:text-[26px] leading-8 text-navy [&_s]:text-[18px]" />
          </div>
          <div className="mt-5 space-y-4">
            <FormProblem status={status} fallback={`You can also write to business@kaushalhub.in or call ${PHONE_TEXT}.`} />
            <div className="flex flex-col-reverse gap-3 sm:flex-row">
              <button type="button" disabled={sending} onClick={() => setPreview(null)} className={buttonClass("secondary", "sm:w-40")}>
                Edit Details
              </button>
              <button
                type="submit"
                form="course-registration"
                disabled={sending}
                aria-busy={sending}
                className={buttonClass("primary", "sm:flex-1 disabled:cursor-wait disabled:opacity-80")}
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
