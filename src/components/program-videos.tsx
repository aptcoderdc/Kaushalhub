import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Section, SectionHeader } from "@/components/site";
import { publicAsset } from "@/lib/public-asset";
import { cn } from "@/lib/utils";
import type { ProgramVideo } from "@/lib/programs";

/**
 * Program videos as a scroll sequence. The stage stays on screen while the visitor scrolls
 * through it, and each further stretch of scrolling brings up the next video in place of the
 * previous one. Each video keeps its own shape (portrait or landscape) inside the stage.
 *
 * Before hydration, with reduced motion, or with a single video, the videos are simply listed.
 */
export function ProgramVideos({ title, sub, items, compact }: { title: string; sub?: string | undefined; items: ProgramVideo[]; compact?: boolean | undefined }) {
  const [sequence, setSequence] = useState(false);
  const [active, setActive] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);

  // Use the sequence only after hydration and when the visitor hasn't asked for less motion.
  useEffect(() => {
    if (items.length < 2) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setSequence(!reduce.matches);
    update();
    reduce.addEventListener("change", update);
    return () => reduce.removeEventListener("change", update);
  }, [items.length]);

  /** Scroll geometry: where the stage starts sticking and how far it stays stuck. */
  const measure = () => {
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track || !stage) return null;
    const stickTop = parseFloat(getComputedStyle(stage).top) || 0;
    const rect = track.getBoundingClientRect();
    return { rect, stickTop, distance: Math.max(1, rect.height - stage.offsetHeight) };
  };

  useEffect(() => {
    if (!sequence) return;
    let frame = 0;
    const update = () => {
      const geometry = measure();
      if (!geometry) return;
      const progress = Math.min(1, Math.max(0, (geometry.stickTop - geometry.rect.top) / geometry.distance));
      setActive(Math.min(items.length - 1, Math.floor(progress * items.length)));
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [sequence, items.length]);

  // A video that scrolls out of view stops playing.
  useEffect(() => {
    videoRefs.current.forEach((video, index) => {
      if (video && index !== active && !video.paused) video.pause();
    });
  }, [active]);

  /** Scrolls to the point in the sequence where video `index` is shown. */
  const goTo = (index: number) => {
    const geometry = measure();
    if (!geometry) return;
    const share = geometry.distance / items.length;
    const top = window.scrollY + geometry.rect.top - geometry.stickTop + share * index + (index > 0 ? share * 0.25 : 0);
    window.scrollTo({ top, behavior: "smooth" });
  };

  const header = <SectionHeader eyebrow="Testimonials" title={title} sub={sub} />;

  if (!sequence) {
    return (
      <Section white className={cn(compact && "max-sm:py-12")}>
        {header}
        <ul className="mt-10 flex flex-col gap-10 lg:flex-row lg:items-start lg:gap-6">
          {items.map((video) => {
            const ratio = video.width / video.height;
            return (
              <li
                key={video.src}
                style={{ "--video-ratio": ratio } as CSSProperties}
                className={cn("min-w-0 lg:flex-[var(--video-ratio)_1_0%]", ratio < 1 && "max-lg:mx-auto max-lg:w-full max-lg:max-w-[320px]")}
              >
                <figure>
                  <VideoFrame video={video} />
                  <figcaption className="mt-4">
                    <span className="block font-serif text-[19px] leading-7 text-navy">{video.title}</span>
                    <span className="mt-1 block text-[15px] leading-6 text-slate">{video.description}</span>
                  </figcaption>
                </figure>
              </li>
            );
          })}
        </ul>
      </Section>
    );
  }

  const current = items[active] ?? items[0]!;
  return (
    <Section white className={cn("!pb-6 md:!pb-10 lg:!pt-12", compact && "max-sm:pt-12")}>
      {/* Laptops show the heading inside the sticky panel instead, so it stays with the videos. */}
      <div className="lg:hidden">{header}</div>
      {/* The track is taller than the stage; the extra height is the scrolling that moves between videos. */}
      <div
        ref={trackRef}
        className="relative mt-8 lg:mt-0 [--stage-h:calc(100svh-10.5rem)] [--stage-top:4.75rem] md:[--stage-h:calc(100svh-7.5rem)] lg:[--stage-h:min(calc(100svh-8rem),46rem)] lg:[--stage-top:6rem]"
        style={{ height: `calc(var(--stage-h) + ${items.length - 1} * 80svh)` }}
      >
        <div
          ref={stageRef}
          className="sticky top-[var(--stage-top)] flex h-[var(--stage-h)] flex-col gap-4 lg:grid lg:grid-cols-12 lg:items-center lg:gap-10"
        >
          {/* Caption and steps: below the video on phones, beside it on laptops. */}
          <div className="order-2 shrink-0 lg:order-1 lg:col-span-4">
            <div className="mb-8 hidden border-b border-border/80 pb-8 lg:block">{header}</div>
            {/* The caption arrives with the incoming video. */}
            <div
              key={active}
              aria-live="polite"
              className="animate-in fade-in slide-in-from-bottom-3 duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] [animation-delay:250ms] [animation-fill-mode:both]"
            >
              <h3 className="font-serif text-[22px] leading-8 text-navy lg:mt-4 lg:text-[30px] lg:leading-10">{current.title}</h3>
              <p className="mt-1 text-[15px] leading-6 text-slate lg:mt-2 lg:text-[17px]">{current.description}</p>
            </div>
            <div className="mt-3 flex items-center gap-2 lg:mt-8">
              {items.map((video, index) => (
                <button
                  key={video.src}
                  type="button"
                  onClick={() => goTo(index)}
                  aria-label={`Show video ${index + 1}: ${video.title}`}
                  aria-current={index === active}
                  className="group grid h-8 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-navy"
                >
                  <span
                    className={cn(
                      "block h-1.5 rounded-full transition-all duration-500 ease-brand",
                      index === active ? "w-10 bg-saffron" : "w-5 bg-navy/20 group-hover:bg-navy/40",
                    )}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Stage: each video is sized to fit inside it without changing its shape. */}
          <div className="relative order-1 min-h-0 flex-1 lg:order-2 lg:col-span-8 lg:h-full lg:overflow-hidden lg:rounded-3xl lg:bg-tint">
            <div className="absolute inset-0 [container-type:size] lg:inset-6">
            {items.map((video, index) => (
              <div
                key={video.src}
                inert={index !== active}
                className={cn("absolute inset-0 grid place-items-center max-lg:items-end", index !== active && "pointer-events-none")}
              >
                {/* Change of video: the outgoing one shrinks back, softens and fades; a beat later the
                    incoming one wipes up into its frame, settling from slightly larger and sharpening.
                    The clip reaches 3rem past the frame so the drop shadow is not cut off. */}
                <div
                  style={{ width: `min(100cqw, ${video.width / video.height} * 100cqh)` }}
                  className={cn(
                    "origin-center transition-[opacity,translate,scale,filter,clip-path] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform",
                    index === active &&
                      "translate-y-0 scale-100 opacity-100 blur-none [clip-path:inset(-3rem)] duration-[1000ms] [transition-delay:180ms]",
                    index < active && "-translate-y-6 scale-[0.9] opacity-0 blur-sm [clip-path:inset(-3rem)] duration-500",
                    index > active && "translate-y-10 scale-[1.04] opacity-0 blur-md [clip-path:inset(35%_-3rem_-3rem_-3rem)] duration-500",
                  )}
                >
                  <VideoFrame video={video} ref={(element) => { videoRefs.current[index] = element; }} />
                </div>
              </div>
            ))}
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}

function VideoFrame({ video, ref }: { video: ProgramVideo; ref?: (element: HTMLVideoElement | null) => void }) {
  return (
    <div className="overflow-hidden rounded-2xl bg-navy shadow-lift">
      <video
        ref={ref}
        controls
        playsInline
        preload="none"
        poster={publicAsset(video.poster)}
        width={video.width}
        height={video.height}
        aria-label={video.title}
        style={{ aspectRatio: `${video.width} / ${video.height}` }}
        className="block h-auto w-full bg-navy"
      >
        <source src={publicAsset(video.src)} type="video/mp4" />
      </video>
    </div>
  );
}
