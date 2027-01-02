import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  BadgeCheck,
  CalendarDays,
  Check,
  Clock,
  GraduationCap,
  IndianRupee,
  Info,
  Landmark,
  Laptop,
  Lightbulb,
  MapPin,
  Rocket,
  Sparkles,
  Target,
  UserRound,
  Users,
  Utensils,
  type LucideIcon,
} from "lucide-react";
import { ButtonLink, EnrollingBadge, Section, SectionHeader, cardSurface } from "@/components/site";
import { FacultySection } from "@/components/faculty-section";
import { ProgramVideos } from "@/components/program-videos";
import { StudentVoices } from "@/components/student-voices";
import { AfterRegistering, CourseAgendaTimeline, CourseBrochureLink, CoursePrice, CourseRegistrationForm, SampleCertificate } from "@/components/course-registration";
import { useExpressInterest } from "@/components/express-interest";
import { FITT_LOCATION_NAME, FITT_LOCATION_URL, type Program, type ProgramSection, type ProgramTopic, GST_NOTE } from "@/lib/programs";
import { publicAsset } from "@/lib/public-asset";
import { cn } from "@/lib/utils";

/**
 * FITT, IIT Delhi campus photo with the FITT badge, used by programs without their own hero image.
 * Web-sized JPEG of public/images/FITT.png (the original is kept next to it).
 */
const CAMPUS_IMAGE = publicAsset("/images/FITT.jpg");
const DEFAULT_HERO_IMAGE = {
  src: "/images/FITT.jpg",
  alt: "FITT, IIT Delhi building with the FITT logo",
  width: 1400,
  height: 1045,
};
/** Facts up to this many characters count as "short" for the compact phone layout. */
const SHORT_FACT = 16;

/** Background used by each content section, so the faculty section can avoid matching its neighbour. */
const sectionTone: Record<ProgramSection["kind"], "tint" | "white" | "default"> = {
  learning: "white",
  journey: "tint",
  campus: "white",
  audience: "default",
  structure: "tint",
  outcomes: "white",
  agenda: "default",
  register: "tint",
  videos: "white",
};

/** Icons for the program facts, by label. Unknown labels get a neutral icon. */
const detailIcons: Record<string, LucideIcon> = {
  Duration: CalendarDays,
  "Program fee": IndianRupee,
  Eligibility: Users,
  Format: Laptop,
  "Campus immersion": Landmark,
  Location: MapPin,
  Date: CalendarDays,
  Certificate: Award,
  Timings: Clock,
  Venue: MapPin,
  "Who it’s for": Users,
  Included: Utensils,
};

const topicIcons: LucideIcon[] = [Lightbulb, Target, Users, Rocket, Sparkles, BadgeCheck];
const audienceIcons: LucideIcon[] = [GraduationCap, Laptop, Rocket, UserRound];
const namedAudienceIcons: Record<NonNullable<ProgramTopic["icon"]>, LucideIcon> = {
  student: GraduationCap,
  developer: Laptop,
  venture: Rocket,
  person: UserRound,
};

export function ProgramDetail({ program }: { program: Program }) {
  // Faculty follows the "Who is this program for" section, or closes the content if there is none.
  const audienceIndex = program.sections.findIndex((section) => section.kind === "audience");
  const facultyIndex = audienceIndex === -1 ? program.sections.length : audienceIndex + 1;
  const nextSection = program.sections[facultyIndex];
  const eligibility = program.details.find((detail) => detail.label === "Eligibility")?.value;
  const compact = Boolean(program.compactMobile);
  const expressInterest = useExpressInterest();
  const signUp =
    program.interestForm === "register" ? (
      <ButtonLink to={program.path} hash="register">Register Now</ButtonLink>
    ) : (
      <ButtonLink to="/contact/" search={{ interest: program.slug }} onClick={expressInterest(program.slug)}>Express Interest</ButtonLink>
    );
  const heroImage = program.heroImage ?? DEFAULT_HERO_IMAGE;
  // Short facts sit two (or three) to a row on compact phones; longer ones take a full row.
  const shortFacts = program.details.filter((detail) => detail.value.length <= SHORT_FACT).length;
  const shortFactSpan = shortFacts % 3 === 0 ? "col-span-2" : "col-span-3";
  // Seven facts fill the width as a row of four and a row of three.
  const sevenFacts = program.details.length === 7;

  return (
    <>
      {/* Hero */}
      <section data-hero className="relative isolate overflow-hidden pb-12 pt-8 md:pb-16 md:pt-12">
        <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-24 h-[26rem] w-[26rem] rounded-full bg-saffron/15 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-32 h-[32rem] w-[32rem] rounded-full bg-navy/10 blur-3xl" />
        <div aria-hidden="true" className="kh-hero-dots pointer-events-none absolute inset-0" />

        <div className="container-site relative">
          <Link
            to="/programs/"
            className="kh-rise group inline-flex min-h-11 items-center gap-2 rounded-sm text-small font-semibold text-navy outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-navy"
          >
            <ArrowLeft className="h-4 w-4 transition-transform duration-300 ease-brand group-hover:-translate-x-1" aria-hidden="true" />
            All Programs
          </Link>

          {/* Compact pages flatten the text column on phones so the image can sit right after the heading. */}
          <div className={cn("grid items-center lg:grid-cols-12", compact ? "mt-4 gap-0 sm:gap-10 lg:gap-12" : "mt-6 gap-10 lg:gap-14")}>
            <div className={cn(compact ? "max-sm:contents lg:col-span-6" : "lg:col-span-7")}>
              {(eligibility || program.enrolling) && (
                <div className="kh-rise flex flex-wrap items-center gap-2 [--kh-delay:40ms]">
                  {program.enrolling && <EnrollingBadge />}
                  {eligibility && (
                    <p className="inline-flex items-center gap-2 rounded-full border border-saffron/30 bg-card px-3 py-1 text-[13px] font-semibold text-saffron-ink shadow-card">
                      <Users className="h-3.5 w-3.5" aria-hidden="true" />
                      {eligibility}
                    </p>
                  )}
                </div>
              )}
              <h1 className={cn("h1 kh-rise mt-5 text-balance [--kh-delay:90ms]", compact && "max-sm:mt-4 max-sm:text-[32px] max-sm:leading-[38px] md:text-[48px] md:leading-[56px]")}>{program.title}</h1>
              <p className={cn("kh-rise mt-5 font-serif text-[22px] leading-8 text-navy [--kh-delay:150ms] md:text-[26px] md:leading-9", compact && "max-sm:mt-3 max-sm:text-[19px] max-sm:leading-7")}>
                <span className="kh-accent">{program.subtitle}</span>
              </p>
              <p className={cn("kh-rise mt-5 max-w-2xl text-slate [--kh-delay:210ms]", compact && "max-sm:order-2 max-sm:mt-6")}>{program.pageDescription ?? program.description}</p>
              <p role="status" className={cn("kh-rise mt-6 flex items-start gap-2 text-small font-medium text-navy [--kh-delay:260ms]", compact && "max-sm:order-2 max-sm:mt-4")}>
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-saffron-ink" aria-hidden="true" />
                {program.heroNotice}
              </p>
              <div className={cn("kh-rise mt-8 flex flex-col gap-3 [--kh-delay:320ms] sm:flex-row sm:flex-wrap sm:[&>*]:shrink-0", compact && "max-sm:order-2 max-sm:mt-6")}>
                {program.interestForm ? (
                  <>
                    {signUp}
                    <ButtonLink to="/contact/" search={{ interest: program.slug }} variant="secondary">Get in Touch</ButtonLink>
                    {program.interestForm === "register" && <CourseBrochureLink />}
                  </>
                ) : (
                  <>
                    <ButtonLink to="/contact/" search={{ interest: program.slug }}>Get in Touch</ButtonLink>
                    <ButtonLink to="/programs/" variant="secondary">Explore all programs</ButtonLink>
                  </>
                )}
              </div>
            </div>
            <figure className={cn("kh-rise-card relative [--kh-delay:220ms]", compact ? "max-sm:order-1 max-sm:mt-6 lg:col-span-6" : "lg:col-span-5")}>
              <div aria-hidden="true" className="absolute -bottom-3 -right-3 hidden h-full w-full rounded-3xl border border-saffron/40 bg-saffron/10 sm:block" />
              {/* Shown at its own ratio so the logos along the bottom are never cropped. */}
              <img
                src={publicAsset(heroImage.src)}
                alt={heroImage.alt}
                width={heroImage.width}
                height={heroImage.height}
                fetchPriority="high"
                decoding="async"
                style={{ aspectRatio: `${heroImage.width} / ${heroImage.height}` }}
                className="relative w-full rounded-2xl object-cover shadow-float sm:rounded-3xl"
              />
            </figure>
          </div>

          {/* Program facts */}
          <dl
            className={cn(
              "kh-rise mt-12 grid gap-px overflow-hidden rounded-2xl border border-border/80 bg-border/70 shadow-lift [--kh-delay:380ms] sm:grid-cols-2",
              // Compact phones: short facts share a row as small tiles, long ones get the full width.
              compact && "max-sm:mt-8 sm:mt-10",
              compact && !sevenFacts ? "grid-cols-6" : "grid-cols-1",
              // Six facts read best as two rows of three; five or four fit one row.
              sevenFacts ? "lg:grid-cols-12" : program.details.length === 5 ? "lg:grid-cols-5" : program.details.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3",
            )}
          >
            {program.details.map(({ label, value }, i) => {
              const Icon = detailIcons[label] ?? Info;
              const short = value.length <= SHORT_FACT;
              return (
                <div
                  key={label}
                  className={cn(
                    "flex gap-3 bg-card p-5 transition-colors duration-300 hover:bg-[color-mix(in_oklch,var(--color-tint)_45%,var(--color-card))]",
                    compact && !sevenFacts && cn(short ? cn(shortFactSpan, "max-sm:flex-col max-sm:gap-2 max-sm:p-4") : "col-span-6 max-sm:p-4", "sm:col-span-1"),
                    i === program.details.length - 1 && program.details.length % 2 === 1 && "sm:col-span-2 lg:col-span-1",
                    sevenFacts && (i < 4 ? "lg:col-span-3" : "lg:col-span-4"),
                  )}
                >
                  <Icon className="mt-0.5 h-5 w-5 shrink-0 text-saffron-ink" strokeWidth={1.75} aria-hidden="true" />
                  <div className="min-w-0">
                    <dt className="eyebrow !text-[11px]">{label}</dt>
                    <dd className="mt-1.5 font-serif text-[17px] leading-6 text-navy">{program.interestForm === "register" && label === "Program fee" ? <CoursePrice note /> : <PlaceValue value={value} />}</dd>
                  </div>
                </div>
              );
            })}
          </dl>
          {program.details.some((detail) => detail.value.endsWith("*")) && (
            <p className="mt-3 text-[12px] leading-5 text-slate">{GST_NOTE}</p>
          )}
        </div>
      </section>

      {program.sections.slice(0, facultyIndex).map((section, index) => (
        <ProgramContentSection key={`${section.kind}-${index}`} section={section} compact={compact} />
      ))}

      {nextSection && sectionTone[nextSection.kind] === "tint" ? (
        <FacultySection faculty={program.faculty} white />
      ) : (
        <FacultySection faculty={program.faculty} tint />
      )}

      {program.sections.slice(facultyIndex).map((section, index) => (
        <ProgramContentSection key={`${section.kind}-${facultyIndex + index}`} section={section} compact={compact} />
      ))}

      {program.studentVoices && (
        // Contrast with whatever comes just before: the faculty section (tinted when it is last) or the last content section.
        <StudentVoices
          tone={(facultyIndex >= program.sections.length ? "tint" : sectionTone[program.sections[program.sections.length - 1]!.kind]) === "tint" ? "white" : "tint"}
        />
      )}

      {/* Closing */}
      <section className="bg-background py-12 md:py-16">
        <div className="container-site">
          <div className="kh-surface-navy relative overflow-hidden rounded-[2rem] bg-navy px-6 py-10 text-center shadow-float sm:px-10 md:py-12">
            <div aria-hidden="true" className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-saffron/20 blur-3xl" />
            <div className="relative mx-auto max-w-2xl">
              <p className="eyebrow !text-saffron">HAVE A QUESTION?</p>
              <p className="mt-4 font-serif text-[20px] leading-8 text-primary-foreground md:text-[24px] md:leading-9">{program.finalNotice}</p>
              <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                {program.interestForm ? (
                  <>
                    {signUp}
                    <ButtonLink to="/contact/" search={{ interest: program.slug }} variant="inverse">Get in Touch</ButtonLink>
                  </>
                ) : (
                  <>
                    <ButtonLink to="/contact/" search={{ interest: program.slug }}>Get in Touch</ButtonLink>
                    <ButtonLink to="/programs/" variant="inverse">Explore all programs</ButtonLink>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function IconTile({ icon: Icon, className }: { icon: LucideIcon; className?: string }) {
  return (
    <span aria-hidden="true" className={cn("grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-tint text-navy transition-colors duration-300 group-hover:bg-navy group-hover:text-primary-foreground", className)}>
      <Icon className="h-6 w-6" strokeWidth={1.5} />
    </span>
  );
}

/** A fact value; the FITT, IIT Delhi campus links to its Google listing (opens in a new tab). */
function PlaceValue({ value }: { value: string }) {
  if (value !== FITT_LOCATION_NAME && value !== `R&I Park, ${FITT_LOCATION_NAME}`) return <>{value}</>;
  return (
    <a
      href={FITT_LOCATION_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="group/place inline-flex items-center gap-1 rounded-sm underline decoration-saffron/60 decoration-1 underline-offset-4 outline-none transition-colors hover:text-ink hover:decoration-saffron focus-visible:ring-2 focus-visible:ring-navy"
    >
      {value}
      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-saffron-ink transition-transform duration-300 ease-brand group-hover/place:-translate-y-0.5 group-hover/place:translate-x-0.5" aria-hidden="true" />
      <span className="sr-only"> (location, opens in a new tab)</span>
    </a>
  );
}

/** Tighter vertical rhythm between sections on compact pages: 48px on phones, 64px on larger screens instead of 96px. */
const compactPad = "max-sm:py-12 md:py-16";
/** Compact phones: a set of cards becomes one card with divided rows, which is quicker to scan. */
const compactList = "max-sm:mt-8 max-sm:gap-0 max-sm:overflow-hidden max-sm:rounded-2xl max-sm:border max-sm:border-border/80 max-sm:bg-card max-sm:shadow-card";
// Each row keeps only its top hairline (none on the first) as the divider.
const compactListItem = "max-sm:rounded-none max-sm:border-x-0 max-sm:border-b-0 max-sm:border-border/70 max-sm:first:border-t-0 max-sm:shadow-none max-sm:hover:translate-y-0 max-sm:hover:shadow-none";

function ProgramContentSection({ section, compact }: { section: ProgramSection; compact?: boolean }) {
  if (section.kind === "learning") {
    return (
      <Section white>
        <SectionHeader eyebrow="Learning focus" title={section.title} />
        <div className={cn("mt-10 grid gap-5", section.columns === 2 ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3")}>
          {section.items.map((item, i) => (
            <article key={item.title} className={cn(cardSurface, "group relative overflow-hidden p-6 hover:-translate-y-1 motion-reduce:hover:translate-y-0 md:p-7")}>
              <div className="flex items-start justify-between gap-4">
                <IconTile icon={topicIcons[i % topicIcons.length] ?? Lightbulb} />
                <span aria-hidden="true" className="font-serif text-[28px] leading-none text-navy/12">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <h3 className="h4 mt-5 font-serif text-navy">{item.title}</h3>
              <p className="mt-2 text-[15px] leading-6 text-slate">{item.description}</p>
            </article>
          ))}
        </div>
      </Section>
    );
  }

  if (section.kind === "journey") {
    return (
      <Section tint>
        <SectionHeader eyebrow="Program journey" title={section.title} />
        <p className="mt-4 flex max-w-3xl items-start gap-2 text-small text-slate">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {section.note}
        </p>
        <ol className={cn("relative mt-12 grid gap-8 sm:grid-cols-2", section.steps.length >= 6 ? "lg:grid-cols-3" : "lg:grid-cols-4")}>
          {section.steps.map((step, index) => (
            <li key={step.period} className="group relative">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-navy bg-card font-serif text-[16px] text-navy shadow-card transition-colors duration-300 group-hover:bg-navy group-hover:text-primary-foreground">
                  {index + 1}
                </span>
                <span aria-hidden="true" className="h-0.5 flex-1 bg-gradient-to-r from-navy/30 to-transparent" />
              </div>
              <p className="eyebrow mt-5 !text-saffron-ink">{step.period}</p>
              <h3 className="h4 mt-2 font-serif text-navy">{step.title}</h3>
              <p className="mt-2 text-[15px] leading-6 text-slate">{step.description}</p>
              {step.weeks && (
                <ul className="mt-4 divide-y divide-navy/10 border-t border-navy/10">
                  {step.weeks.map(([week, topic]) => (
                    <li key={week} className="py-2.5">
                      <span className="block text-[12px] font-semibold uppercase tracking-[0.1em] text-navy/60">{week}</span>
                      <span className="mt-0.5 block text-[15px] leading-6 text-ink">{topic}</span>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>
      </Section>
    );
  }

  if (section.kind === "campus") {
    return (
      <Section white>
        <div className="kh-surface-navy grid items-center gap-8 overflow-hidden rounded-3xl bg-navy p-7 shadow-float sm:p-10 lg:grid-cols-12 lg:gap-12 lg:p-12">
          <div className="lg:col-span-7">
            <p className="eyebrow !text-saffron">Campus immersion</p>
            <h2 className="h2 mt-4 text-balance !text-primary-foreground">{section.title}</h2>
            <p className="mt-4 max-w-2xl text-primary-foreground/80">{section.body}</p>
          </div>
          <div className="lg:col-span-5">
            <div className="flex items-center gap-4 rounded-2xl border border-primary-foreground/15 bg-primary-foreground/[0.06] p-5 backdrop-blur">
              <img src={CAMPUS_IMAGE} alt="" aria-hidden="true" width={96} height={72} loading="lazy" className="h-16 w-20 shrink-0 rounded-xl object-cover object-top" />
              <div>
                <p className="flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.12em] text-saffron">
                  <Landmark className="h-3.5 w-3.5" aria-hidden="true" /> FITT, IIT Delhi
                </p>
                <p className="mt-1 font-serif text-[18px] leading-6 text-primary-foreground">In-person campus experience</p>
              </div>
            </div>
          </div>
        </div>
      </Section>
    );
  }

  if (section.kind === "audience") {
    return (
      <Section className={cn(compact && compactPad)}>
        <SectionHeader eyebrow="Audience" title={section.title} />
        {section.body && !section.groups && (
          <div className="relative mt-8 overflow-hidden rounded-2xl border border-border/80 bg-card p-7 shadow-card md:p-9">
            <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-saffron to-saffron/30" />
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
              <IconTile icon={UserRound} className="bg-navy text-primary-foreground" />
              <p className="font-serif text-[19px] leading-8 text-ink md:text-[21px] md:leading-9">{section.body}</p>
            </div>
          </div>
        )}
        {section.body && section.groups && <p className="mt-5 max-w-3xl text-slate">{section.body}</p>}
        {section.groups && (
          <div className={cn("mt-10 grid gap-5 sm:grid-cols-2", section.groups.length !== 2 && "lg:grid-cols-3", compact && cn(compactList, "sm:mt-8 sm:max-lg:grid-cols-1"))}>
            {section.groups.map((group, i) => (
              <article key={group.title} className={cn(cardSurface, "group p-6 hover:-translate-y-1 motion-reduce:hover:translate-y-0 md:p-7", compact && cn(compactListItem, "flex gap-4 max-sm:p-5"))}>
                <IconTile icon={(group.icon && namedAudienceIcons[group.icon]) ?? audienceIcons[i % audienceIcons.length] ?? Users} className={cn(compact && "max-sm:h-10 max-sm:w-10")} />
                <div>
                  <h3 className={cn("h4 mt-5 font-serif text-navy", compact && "mt-0.5")}>{group.title}</h3>
                  <p className="mt-2 text-[15px] leading-6 text-slate">{group.description}</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </Section>
    );
  }

  if (section.kind === "structure") {
    // Cards fill the full width: three to a row, and a last row of two shares it equally.
    const lastTwo = section.items.length % 3 === 2 ? section.items.length - 2 : section.items.length;
    return (
      <Section tint className={compactPad}>
        <p className="eyebrow mb-4">Program structure</p>
        <h2 className="h2 text-balance">{section.title}</h2>
        <ol className={cn("mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-6", compactList)}>
          {section.items.map((item, index) => (
            <li
              key={item.title}
              className={cn(
                cardSurface,
                "flex gap-4 p-5 md:p-6",
                compactListItem,
                index < lastTwo ? "lg:col-span-2" : "lg:col-span-3",
                index === section.items.length - 1 && section.items.length % 2 === 1 && "sm:max-lg:col-span-2",
              )}
            >
              <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-navy bg-card font-serif text-[15px] text-navy">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0 pt-1">
                <h3 className="h4 font-serif text-navy">{item.title}</h3>
                <p className="mt-1.5 text-[15px] leading-6 text-slate">{item.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>
    );
  }

  if (section.kind === "outcomes") {
    // One card across the full width, with an equal column for each outcome on laptops.
    return (
      <Section white className={compactPad}>
        <SectionHeader eyebrow="Outcomes" title={section.title} />
        <ul className={cn(cardSurface, "mt-8 grid divide-y divide-border/70 overflow-hidden rounded-2xl lg:auto-cols-fr lg:grid-flow-col lg:divide-x lg:divide-y-0")}>
          {section.items.map((item) => (
            <li key={item} className="flex items-start gap-4 p-5 lg:flex-col lg:gap-3 lg:p-6">
              <span aria-hidden="true" className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-saffron/15 text-saffron-ink">
                <Check className="h-4 w-4" strokeWidth={2.5} />
              </span>
              <span className="leading-6 text-ink max-lg:pt-1">{item}</span>
            </li>
          ))}
        </ul>
      </Section>
    );
  }

  if (section.kind === "register") {
    return (
      <Section tint className={cn(compact && compactPad)}>
        <SectionHeader eyebrow="Registration" title={section.title} sub={section.body} />
        {/* The form and the column beside it start and end on the same lines. */}
        <div className="mt-8 grid gap-6 lg:grid-cols-12 lg:gap-8">
          <div id="register" className={cn(cardSurface, "min-w-0 scroll-mt-4 rounded-3xl p-6 md:p-8 lg:col-span-7")}>
            <CourseRegistrationForm />
          </div>
          <div className="flex min-w-0 flex-col gap-6 lg:col-span-5">
            <SampleCertificate />
            <AfterRegistering className="flex-1" />
          </div>
        </div>
      </Section>
    );
  }

  if (section.kind === "videos") {
    return <ProgramVideos title={section.title} sub={section.sub} items={section.items} compact={compact} />;
  }

  return (
    <Section className={cn(compact && compactPad)}>
      <SectionHeader eyebrow="Day plan" title={section.title} sub={section.body} />
      <div className="mt-8">
        <CourseAgendaTimeline />
      </div>
    </Section>
  );
}
