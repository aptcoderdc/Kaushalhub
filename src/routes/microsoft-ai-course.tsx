import { createFileRoute } from "@tanstack/react-router";
import { Award, CalendarDays, Clock, IndianRupee, MapPin, Users, Utensils, type LucideIcon } from "lucide-react";
import { CourseAgenda, CourseBrochureLink, CoursePrice, CourseRegistrationForm, SampleCertificate } from "@/components/course-registration";
import { cardSurface } from "@/components/site";
import { phoneNumbers } from "@/lib/contact";
import { COURSE_TITLE, courseFacts } from "@/lib/microsoft-course";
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
 * It is the short version of the public course page (/programs/generative-ai-in-action/): same
 * form, fee and day plan, all from src/lib/microsoft-course.ts.
 */
const CONTACT_PHONE = phoneNumbers[0]!;
const CONTACT_EMAIL = "business@kaushalhub.in";
const DESCRIPTION =
  "A hands-on day with Microsoft at FITT, IIT Delhi, for curious minds and problem-solvers from any field who want to use AI to work smarter and build faster.";

export const Route = createFileRoute("/microsoft-ai-course")({
  head: () => ({
    meta: [
      { title: "Generative AI in Action | Kaushal Hub" },
      { name: "description", content: DESCRIPTION },
      { name: "robots", content: "noindex, nofollow" },
      // Link preview when the page is shared (LinkedIn, WhatsApp).
      { property: "og:title", content: COURSE_TITLE },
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

const factIcons: LucideIcon[] = [IndianRupee, CalendarDays, Clock, MapPin, Users, Award, Utensils];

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
            <CourseBrochureLink className="mt-6 self-start" />
            <dl className="kh-rise mt-8 flex flex-1 flex-col divide-y divide-border/70 overflow-hidden rounded-3xl border border-border/80 bg-card shadow-card [--kh-delay:240ms]">
              {courseFacts.map(({ label, value }, index) => {
                const Icon = factIcons[index] ?? Award;
                return (
                <div key={label} className="flex flex-1 items-center gap-4 px-5 py-3.5 md:px-6">
                  <Icon className="h-5 w-5 shrink-0 text-saffron-ink" strokeWidth={1.75} aria-hidden="true" />
                  <div className="min-w-0 flex-1 sm:flex sm:items-center sm:gap-5">
                    <dt className="text-small leading-6 text-slate sm:w-24 sm:shrink-0">{label}</dt>
                    <dd className="min-w-0 font-medium leading-6 text-navy">{index === 0 ? <CoursePrice note /> : value}</dd>
                  </div>
                </div>
                );
              })}
            </dl>
          </div>

          <div id="register" className={cn(cardSurface, "min-w-0 scroll-mt-4 rounded-3xl p-6 md:p-8")}>
            <CourseRegistrationForm />
          </div>
        </div>

        {/* The day and the venue, on the same two columns. */}
        <div className="mt-10 grid gap-10 lg:mt-12 lg:grid-cols-2 lg:gap-12">
          <div className={cn(cardSurface, "flex min-w-0 flex-col rounded-3xl p-6 md:p-8")}>
            <h2 className="h3">How the day looks</h2>
            <div className="mt-6 flex flex-1 flex-col">
              <CourseAgenda />
            </div>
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
            <SampleCertificate />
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
