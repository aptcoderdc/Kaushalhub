import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import { Section, SectionHeader } from "@/components/site";
import { publicAsset } from "@/lib/public-asset";
import { cn } from "@/lib/utils";

/**
 * Testimonials for the "Hear It From Our Participants" section: video cards and written quote cards.
 *
 * Only add real testimonials, given with the person's permission. A quote card shows a name and
 * role, so visitors read it as that person's own words. Cards appear in the order listed; up to
 * four sit in one row on laptops (e.g. quote, video, quote, video).
 */
type VideoTestimonial = {
  kind: "video";
  label: string;
  /** Who is speaking, shown over the bottom of the video. */
  name: string;
  /** Their class, college or role, shown under the name. */
  detail: string;
  /** Paths under public/. */
  src: string;
  poster: string;
  /** Length shown on the card, e.g. "0:36". */
  duration: string;
};

type QuoteTestimonial = {
  kind: "quote";
  label: string;
  quote: string;
  name: string;
  /** Class, course, role or organisation, shown under the name. */
  detail: string;
};

export type Testimonial = VideoTestimonial | QuoteTestimonial;

export const studentTestimonials: Testimonial[] = [
  {
    kind: "video",
    label: "Participant voice",
    name: "Ansh Sinha",
    detail: "Student, JBIT, Dehradun",
    src: "/videos/students/student-1.mp4",
    poster: "/videos/students/student-1-poster.jpg",
    duration: "0:36",
  },
  {
    kind: "video",
    label: "Participant voice",
    name: "Rupanshu",
    detail: "Student, JBIT, Dehradun",
    src: "/videos/students/student-2.mp4",
    poster: "/videos/students/student-2-poster.jpg",
    duration: "0:35",
  },
];

/** Row width by number of cards, so a short row stays centred instead of stretching. */
const gridColumns: Record<number, string> = {
  1: "sm:max-w-[340px]",
  2: "sm:max-w-[600px] sm:grid-cols-2",
  3: "sm:max-w-[1060px] sm:grid-cols-2 lg:grid-cols-3",
  4: "sm:grid-cols-2 lg:grid-cols-4",
};

/** "Hear It From Our Participants": centred heading over a row of testimonial cards. Only one video plays at a time. */
export function StudentVoices({ tone = "tint", items = studentTestimonials }: { tone?: "tint" | "white"; items?: Testimonial[] }) {
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const onPlay = (event: Event) => {
      for (const video of Array.from(list.querySelectorAll("video"))) {
        if (video !== event.target && !video.paused) video.pause();
      }
    };
    list.addEventListener("play", onPlay, true);
    return () => list.removeEventListener("play", onPlay, true);
  }, []);

  if (items.length === 0) return null;
  return (
    <Section tint={tone === "tint"} white={tone === "white"} className="!py-14 md:!py-20">
      <SectionHeader
        center
        eyebrow="Participant voices"
        title="Hear It From Our Participants"
        sub="Participants share what they took away from learning with Kaushal Hub at FITT, IIT Delhi."
      />
      {/* Phones: a swipeable row (one card in view, the next peeking in). Larger screens: a centred grid. */}
      <ul
        ref={listRef}
        className={cn(
          "-mx-5 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          "sm:mx-auto sm:grid sm:w-full sm:gap-5 sm:overflow-visible sm:px-0 sm:pb-0 md:mt-10 lg:gap-6",
          gridColumns[Math.min(items.length, 4)],
        )}
      >
        {items.map((item) => (
          <li key={item.kind === "video" ? item.src : item.name} className="flex w-[72%] max-w-[300px] shrink-0 snap-center sm:w-full sm:max-w-none">
            {item.kind === "video" ? <VideoCard item={item} /> : <QuoteCard item={item} />}
          </li>
        ))}
      </ul>
    </Section>
  );
}

const cardShell =
  "relative w-full overflow-hidden rounded-3xl shadow-card transition-[box-shadow,translate] duration-500 ease-brand hover:-translate-y-1 hover:shadow-lift motion-reduce:hover:translate-y-0";

function VideoCard({ item }: { item: VideoTestimonial }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);

  const start = () => {
    setStarted(true);
    void videoRef.current?.play();
  };

  return (
    <figure className={cn(cardShell, "group/card aspect-[9/16] bg-navy")}>
      <video
        ref={videoRef}
        playsInline
        preload="none"
        controls={started}
        poster={publicAsset(item.poster)}
        aria-label={`${item.label}: ${item.name}, ${item.detail}`}
        className="absolute inset-0 h-full w-full object-cover"
        onEnded={() => setStarted(false)}
      >
        <source src={publicAsset(item.src)} type="video/mp4" />
      </video>

      {/* Card overlay until the video starts; then the video's own controls take over. */}
      <div className={cn("transition-opacity duration-500", started && "pointer-events-none opacity-0")}>
        <span className="absolute left-4 top-4 z-10 rounded-full bg-card/95 px-3.5 py-1.5 text-[12px] font-semibold uppercase tracking-[0.12em] text-saffron-ink shadow-card">
          {item.label}
        </span>
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-navy/95 via-navy/55 to-transparent" />
        <button
          type="button"
          onClick={start}
          tabIndex={started ? -1 : 0}
          aria-label={`Play video: ${item.name}, ${item.detail} (${item.duration})`}
          className="absolute inset-0 grid place-items-center rounded-3xl outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-saffron"
        >
          <span className="grid h-16 w-16 place-items-center rounded-full bg-saffron text-navy shadow-float ring-8 ring-saffron/25 transition-transform duration-300 ease-brand group-hover/card:scale-110 motion-reduce:group-hover/card:scale-100">
            <Play className="ml-1 h-7 w-7 fill-current" aria-hidden="true" />
          </span>
        </button>
        <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5">
          <span className="min-w-0">
            <span className="block font-serif text-[20px] leading-7 text-primary-foreground">{item.name}</span>
            <span className="mt-0.5 block text-small leading-5 text-primary-foreground/80">{item.detail}</span>
          </span>
          <span className="shrink-0 rounded-full bg-primary-foreground/15 px-2.5 py-1 text-[12px] font-semibold tabular-nums text-primary-foreground backdrop-blur">
            {item.duration}
          </span>
        </figcaption>
      </div>
    </figure>
  );
}

function QuoteCard({ item }: { item: QuoteTestimonial }) {
  return (
    <figure className={cn(cardShell, "flex flex-col border border-border/80 bg-card p-6 lg:p-7")}>
      <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-saffron-ink">{item.label}</p>
      <span aria-hidden="true" className="mt-6 h-8 font-serif text-[80px] leading-[0.75] text-saffron">
        “
      </span>
      <blockquote className="mt-4 flex-1 text-[16px] leading-7 text-ink">{item.quote}</blockquote>
      <figcaption className="mt-6 flex items-center gap-3 border-t border-border/80 pt-5">
        <span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-saffron/15 font-serif text-[18px] text-saffron-ink">
          {item.name.charAt(0)}
        </span>
        <span className="min-w-0">
          <span className="block font-semibold text-navy">{item.name}</span>
          <span className="block text-small leading-5 text-slate">{item.detail}</span>
        </span>
      </figcaption>
    </figure>
  );
}
