import { createContext, useContext, useEffect, useState, type MouseEvent, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowRight, Check, Info } from "lucide-react";
import { Consent } from "@/components/ApplyForm";
import { FormDialog, isPlainClick } from "@/components/form-dialog";
import { Field, buttonClass } from "@/components/site";
import { FormProblem, Honeypot, useFormSubmit } from "@/hooks/use-form-submit";
import { PHONE_TEXT } from "@/lib/contact";
import { programs, type Program } from "@/lib/programs";

/**
 * "Express Interest" popup for courses that take expressions of interest rather than
 * applications (programs with `interestForm`). One dialog for the whole site; buttons open it
 * for a specific course. The buttons link to /contact?interest=<course> underneath, so they still
 * work without JavaScript or when opened in a new tab.
 *
 * Shareable link: a course page URL ending in #express-interest opens the popup straight away,
 * e.g. https://kaushalhub.in/programs/generative-ai-in-action/?ref=abc-college#express-interest
 * Any `ref` / `utm_*` values in that link are sent with the form, so each college or campaign
 * link can be told apart in the sheet.
 */
export const EXPRESS_INTEREST_HASH = "express-interest";
const SOURCE_PARAMS = ["ref", "utm_source", "utm_medium", "utm_campaign"] as const;

/** Campaign values from the current URL, e.g. { ref: "abc-college" }. */
export function readSource(): Record<string, string> {
  const params = new URLSearchParams(window.location.search);
  const source: Record<string, string> = {};
  for (const key of SOURCE_PARAMS) {
    const value = params.get(key)?.trim().slice(0, 120);
    if (value) source[key] = value;
  }
  return source;
}

const ExpressInterestContext = createContext<((slug: string) => void) | null>(null);

export function ExpressInterestProvider({ children }: { children: ReactNode }) {
  const [program, setProgram] = useState<Program>();
  const [open, setOpen] = useState(false);
  const [session, setSession] = useState(0);
  const [source, setSource] = useState<Record<string, string>>({});
  const show = (slug: string) => {
    const found = programs.find((item) => item.slug === slug && item.interestForm);
    if (!found) return;
    setProgram(found);
    setSource(readSource());
    setSession((value) => value + 1);
    setOpen(true);
  };

  // A course page opened from a shared link ending in #express-interest shows the form at once.
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  useEffect(() => {
    if (window.location.hash !== `#${EXPRESS_INTEREST_HASH}`) return;
    const course = programs.find((item) => item.interestForm && pathname.replace(/\/$/, "") === item.path);
    if (course) show(course.slug);
    // `show` only reads stable data; re-running on every render is not wanted.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return (
    <ExpressInterestContext.Provider value={show}>
      {children}
      {program && (
        <FormDialog
          open={open}
          onOpenChange={setOpen}
          eyebrow="Express interest"
          title={program.title}
          description="Share a few details and our team will get in touch with the next steps, including dates and how to join."
        >
          <InterestForm key={session} program={program} source={source} onDone={() => setOpen(false)} />
        </FormDialog>
      )}
    </ExpressInterestContext.Provider>
  );
}

/** Click handler that opens the popup for `slug` on a plain click; other clicks follow the link. */
export function useExpressInterest() {
  const open = useContext(ExpressInterestContext);
  return (slug: string) => (event: MouseEvent<HTMLElement>) => {
    if (!open || !isPlainClick(event)) return;
    event.preventDefault();
    open(slug);
  };
}

/**
 * Bottom row of a program card. "View Program" is the card's link and covers the whole card
 * (its ::after fills the card, which must be `relative`); "Express Interest", for courses that
 * take it, sits above that layer so it opens the popup instead.
 */
export function ProgramCardActions({ to, title, slug, interestForm, className }: { to: string; title: string; slug: string; interestForm?: string | undefined; className?: string }) {
  const expressInterest = useExpressInterest();
  return (
    <span className={`flex flex-wrap items-center gap-x-5 gap-y-3 ${className ?? ""}`}>
      {interestForm && (
        <Link
          to="/contact/"
          search={{ interest: slug }}
          onClick={expressInterest(slug)}
          className="relative z-10 inline-flex h-10 items-center rounded-full border border-saffron/60 bg-saffron/10 px-4 text-small font-semibold text-navy outline-none transition-colors duration-300 hover:border-saffron hover:bg-saffron focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2"
        >
          Express Interest
        </Link>
      )}
      <Link
        to={to}
        className="inline-flex items-center gap-2 text-small font-semibold text-navy outline-none after:absolute after:inset-0 after:content-[''] focus-visible:underline"
      >
        View Program<span className="sr-only">: {title}</span>
        <ArrowRight className="h-4 w-4 transition-transform duration-300 ease-brand group-hover:translate-x-1" aria-hidden="true" />
      </Link>
    </span>
  );
}

const yearsOfStudy = ["1st year", "2nd year", "3rd year", "4th year", "5th year", "Recently graduated", "Other"];
const aiExperience = ["New to AI tools", "I use tools like ChatGPT or Copilot", "I have built projects using AI"];
const ventureStages = ["Just exploring entrepreneurship", "I have an idea", "I’m already building something"];

function InterestForm({ program, source, onDone }: { program: Program; source: Record<string, string>; onDone: () => void }) {
  const { status, onSubmit, sending } = useFormSubmit("interest");

  if (status === "sent") {
    return (
      <div role="status" className="kh-panel rounded-2xl border border-saffron/40 bg-card p-6 text-center shadow-card md:p-8">
        <span aria-hidden="true" className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-saffron/15 text-saffron-ink">
          <Check className="h-6 w-6" strokeWidth={2.25} />
        </span>
        <h3 className="h3 mt-4">Thank you for your interest.</h3>
        <p className="mx-auto mt-3 max-w-md text-slate">
          We’ve noted your interest in the {program.title}. Our team will get in touch with the next steps.
        </p>
        <button type="button" onClick={onDone} className={buttonClass("primary", "mt-6 w-full sm:w-auto")}>
          Done
        </button>
      </div>
    );
  }

  return (
    <form className="relative grid gap-5 md:grid-cols-2" onSubmit={onSubmit}>
      <Honeypot />
      <input type="hidden" name="program" value={program.title} />
      <input type="hidden" name="programSlug" value={program.slug} />
      {Object.entries(source).map(([key, value]) => (
        <input key={key} type="hidden" name={key} value={value} />
      ))}

      <Field label="Full name" name="name" required autoComplete="name" />
      <Field label="Email address" name="email" type="email" required autoComplete="email" />
      <Field label="Phone / WhatsApp number" name="phone" type="tel" required autoComplete="tel" />
      <Field label="City (optional)" name="city" autoComplete="address-level2" />
      {program.interestForm === "developer" ? (
        <>
          <Field label="College / university" name="college" required autoComplete="organization" />
          <Field label="Roll / enrolment no." name="rollNumber" required />
        </>
      ) : (
        <div className="md:col-span-2">
          <Field label="College / university" name="college" required autoComplete="organization" />
        </div>
      )}
      <Field
        label="Course"
        name="course"
        required
        placeholder={program.interestForm === "developer" ? "e.g. B.Tech Computer Science" : "e.g. BBA, B.Tech, B.Com"}
      />
      <Field label="Year of study" name="yearOfStudy" as="select" required options={yearsOfStudy} />

      {program.interestForm === "developer" ? (
        <div className="md:col-span-2">
          <Field label="Your experience with AI tools (optional)" name="aiExperience" as="select" options={aiExperience} />
        </div>
      ) : (
        <>
          <div className="md:col-span-2">
            <Field label="Where are you with your idea? (optional)" name="ventureStage" as="select" options={ventureStages} />
          </div>
          <div className="md:col-span-2">
            <Field label="Tell us briefly about your idea (optional)" name="ideaSummary" as="textarea" />
          </div>
        </>
      )}

      <div className="md:col-span-2">
        <Field label="Anything you’d like to ask? (optional)" name="question" as="textarea" />
      </div>

      <Consent label={`I agree to be contacted by Kaushal Hub about the ${program.title}.`} />

      {program.feeNotice && (
        <p className="flex gap-3 rounded-xl border border-navy/15 bg-tint p-4 text-small leading-6 text-navy md:col-span-2">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {program.feeNotice}
        </p>
      )}

      <FormProblem status={status} fallback={`You can also write to hello@kaushalhub.in or call ${PHONE_TEXT}.`} />

      <div className="md:col-span-2">
        <button
          type="submit"
          disabled={sending}
          aria-busy={sending}
          className={buttonClass("primary", "w-full disabled:cursor-wait disabled:opacity-80 md:w-auto")}
        >
          {sending ? "Sending…" : "Express Interest"}
        </button>
      </div>
    </form>
  );
}
