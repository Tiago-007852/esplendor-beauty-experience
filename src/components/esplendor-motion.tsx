import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

export type Pic = { src: string; alt: string };

/** Adds `is-in` once the element scrolls into view. */
export function useInView<T extends HTMLElement>(threshold = 0.15) {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") return setInView(true);
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, inView] as const;
}

export function Reveal({
  children,
  delay = 0,
  className = "",
  as: Tag = "div",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "li" | "section";
}) {
  const [ref, inView] = useInView<HTMLDivElement>();
  return (
    <Tag
      ref={ref as never}
      className={`reveal ${inView ? "is-in" : ""} ${className}`}
      style={{ "--d": `${delay}ms` } as CSSProperties}
    >
      {children}
    </Tag>
  );
}

/** Counts up to `to` when visible. */
export function Counter({ to, suffix = "" }: { to: number; suffix?: string }) {
  const [ref, inView] = useInView<HTMLSpanElement>(0.5);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return;
    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / 1600);
      setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, to]);
  return (
    <span ref={ref}>
      {n}
      {suffix}
    </span>
  );
}

/** Floating golden dust particles. Generated after mount to keep SSR markup stable. */
export function GoldDust({ count = 28 }: { count?: number }) {
  const [dots, setDots] = useState<CSSProperties[]>([]);
  useEffect(() => {
    setDots(
      Array.from(
        { length: count },
        () =>
          ({
            left: `${Math.random() * 100}%`,
            bottom: `${-10 - Math.random() * 20}%`,
            width: `${2 + Math.random() * 4}px`,
            height: `${2 + Math.random() * 4}px`,
            animationDuration: `${9 + Math.random() * 12}s`,
            animationDelay: `${-Math.random() * 20}s`,
            "--dx": `${(Math.random() - 0.5) * 160}px`,
            "--o": `${0.35 + Math.random() * 0.6}`,
            "--s": `${0.6 + Math.random()}`,
          }) as CSSProperties,
      ),
    );
  }, [count]);
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {dots.map((s, i) => (
        <span
          key={i}
          className="absolute rounded-full bg-gold shadow-[0_0_10px_2px_oklch(0.78_0.12_82/0.5)]"
          style={{
            ...s,
            animationName: "float-up",
            animationTimingFunction: "linear",
            animationIterationCount: "infinite",
          }}
        />
      ))}
    </div>
  );
}

export function Marquee({ items }: { items: string[] }) {
  const row = [...items, ...items];
  return (
    <div className="relative overflow-hidden border-y border-border bg-card py-6">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-linear-to-r from-card to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-linear-to-l from-card to-transparent" />
      <div className="flex w-max animate-[marquee_45s_linear_infinite] items-center gap-10 hover:[animation-play-state:paused]">
        {row.map((t, i) => (
          <span
            key={i}
            className="flex items-center gap-10 whitespace-nowrap font-display text-3xl italic text-foreground/80 sm:text-4xl"
          >
            {t}
            <span className="text-lg not-italic text-primary">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/** Opening curtain with the logo. Pure CSS timing, so it always clears even before JS runs. */
export function Splash({ logo }: { logo: string }) {
  return (
    <div
      aria-hidden
      className="fixed inset-0 z-[100] flex items-center justify-center bg-background"
      style={{ animation: "splash-out 0.7s ease 1.5s forwards" }}
    >
      <img
        src={logo}
        alt=""
        className="w-56 sm:w-72"
        style={{
          animation: "logo-in 1.3s cubic-bezier(0.2,0.7,0.2,1) both, glow 3s ease-in-out infinite",
        }}
      />
      <div className="absolute bottom-[30%] left-1/2 h-px w-40 -translate-x-1/2 overflow-hidden bg-border">
        <div
          className="h-full w-full origin-left bg-gold"
          style={{ animation: "line-grow 1.4s ease both" }}
        />
      </div>
    </div>
  );
}

/** Crossfading Ken Burns slideshow. */
export function HeroSlideshow({ slides, interval = 6000 }: { slides: Pic[]; interval?: number }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((x) => (x + 1) % slides.length), interval);
    return () => clearInterval(t);
  }, [slides.length, interval]);
  return (
    <>
      {slides.map((s, k) => (
        <div
          key={s.src}
          className="absolute inset-0 transition-opacity duration-[1800ms] ease-in-out"
          style={{ opacity: k === i ? 1 : 0 }}
        >
          <img
            src={s.src}
            alt={k === 0 ? s.alt : ""}
            fetchPriority={k === 0 ? "high" : "low"}
            loading={k === 0 ? "eager" : "lazy"}
            className="h-full w-full object-cover"
            style={{ animation: k === i ? `kenburns ${interval + 2000}ms ease-out both` : "none" }}
          />
        </div>
      ))}
      <div className="absolute bottom-6 left-5 z-10 flex gap-2 sm:left-10">
        {slides.map((s, k) => (
          <button
            key={s.src}
            onClick={() => setI(k)}
            aria-label={`Foto ${k + 1}`}
            className="group h-6 py-2.5"
          >
            <span
              className={`block h-px transition-all duration-700 ${k === i ? "w-12 bg-gold" : "w-6 bg-foreground/40 group-hover:bg-foreground/80"}`}
            />
          </button>
        ))}
      </div>
    </>
  );
}

/** Draggable carousel with autoplay (paused on hover / touch) and gold controls. */
export function GoldCarousel({
  items,
  onOpen,
  slideClass,
  imgClass = "aspect-[4/5]",
  autoplay = 4500,
  caption = true,
}: {
  items: Pic[];
  onOpen: (index: number) => void;
  slideClass: string;
  imgClass?: string;
  autoplay?: number | false;
  caption?: boolean;
}) {
  const [ref, api] = useEmblaCarousel({ loop: items.length > 2, align: "start", dragFree: false });
  const [sel, setSel] = useState(0);
  const [snaps, setSnaps] = useState<number[]>([]);
  const paused = useRef(false);

  useEffect(() => {
    if (!api) return;
    const update = () => setSel(api.selectedScrollSnap());
    setSnaps(api.scrollSnapList());
    update();
    api.on("select", update);
    api.on("reInit", () => {
      setSnaps(api.scrollSnapList());
      update();
    });
    api.on("pointerDown", () => {
      paused.current = true;
    });
    return () => {
      api.off("select", update);
    };
  }, [api]);

  useEffect(() => {
    if (!api || !autoplay || items.length < 2) return;
    const t = setInterval(() => {
      if (!paused.current && document.visibilityState === "visible") api.scrollNext();
    }, autoplay);
    return () => clearInterval(t);
  }, [api, autoplay, items.length]);

  const prev = useCallback(() => api?.scrollPrev(), [api]);
  const next = useCallback(() => api?.scrollNext(), [api]);

  return (
    <div
      className="relative"
      onMouseEnter={() => (paused.current = true)}
      onMouseLeave={() => (paused.current = false)}
    >
      <div ref={ref} className="overflow-hidden">
        <div className="-ml-4 flex touch-pan-y">
          {items.map((m, k) => (
            <div key={m.src + k} className={`min-w-0 shrink-0 pl-4 ${slideClass}`}>
              <button
                onClick={() => onOpen(k)}
                className={`group gold-frame relative block w-full overflow-hidden ${imgClass}`}
              >
                <img
                  src={m.src}
                  alt={m.alt}
                  loading="lazy"
                  draggable={false}
                  className="h-full w-full object-cover object-top transition duration-[1200ms] ease-out group-hover:scale-110"
                />
                <span className="absolute inset-0 bg-linear-to-t from-background/90 via-background/0 to-background/0 opacity-70 transition duration-500 group-hover:opacity-100" />
                {caption && (
                  <span className="absolute inset-x-0 bottom-0 translate-y-2 p-4 text-left text-sm text-foreground/90 opacity-0 transition duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                    {m.alt}
                  </span>
                )}
              </button>
            </div>
          ))}
        </div>
      </div>
      {snaps.length > 1 && (
        <div className="mt-6 flex items-center justify-between gap-4">
          <div className="flex flex-wrap gap-1.5">
            {snaps.map((_, k) => (
              <button
                key={k}
                onClick={() => api?.scrollTo(k)}
                aria-label={`Ir para ${k + 1}`}
                className="py-2"
              >
                <span
                  className={`block h-px transition-all duration-500 ${k === sel ? "w-10 bg-gold" : "w-4 bg-foreground/30"}`}
                />
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button
              onClick={prev}
              aria-label="Anterior"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-primary/40 text-primary transition hover:bg-primary hover:text-primary-foreground"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={next}
              aria-label="Seguinte"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-primary/40 text-primary transition hover:bg-primary hover:text-primary-foreground"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/** Fullscreen viewer with arrows, keyboard and swipe. */
export function Lightbox({
  items,
  index,
  onClose,
  onIndex,
}: {
  items: Pic[];
  index: number;
  onClose: () => void;
  onIndex: (i: number) => void;
}) {
  const n = items.length;
  const go = useCallback((d: number) => onIndex((index + d + n) % n), [index, n, onIndex]);
  const touch = useRef<number | null>(null);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", k);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", k);
      document.body.style.overflow = prev;
    };
  }, [go, onClose]);
  const it = items[index];
  if (!it) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={it.alt}
      className="fixed inset-0 z-50 flex flex-col bg-background/97 backdrop-blur-md animate-in fade-in duration-300"
      onClick={onClose}
      onTouchStart={(e) => (touch.current = e.touches[0]?.clientX ?? null)}
      onTouchEnd={(e) => {
        const x = e.changedTouches[0]?.clientX;
        if (touch.current != null && x != null && Math.abs(x - touch.current) > 50)
          go(x < touch.current ? 1 : -1);
        touch.current = null;
      }}
    >
      <div className="flex items-center justify-between px-5 py-4 text-sm text-muted-foreground">
        <span className="tracking-[0.3em]">
          {String(index + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
        </span>
        <button
          aria-label="Fechar"
          onClick={onClose}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-primary/40 text-primary hover:bg-primary hover:text-primary-foreground"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 pb-4 sm:px-20">
        <img
          key={it.src}
          src={it.src}
          alt={it.alt}
          onClick={(e) => e.stopPropagation()}
          className="max-h-full max-w-full object-contain animate-in zoom-in-95 fade-in duration-500"
        />
        {n > 1 && (
          <>
            <button
              aria-label="Anterior"
              onClick={(e) => {
                e.stopPropagation();
                go(-1);
              }}
              className="absolute left-3 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-primary/40 bg-background/60 text-primary hover:bg-primary hover:text-primary-foreground sm:flex"
            >
              <ChevronLeft />
            </button>
            <button
              aria-label="Seguinte"
              onClick={(e) => {
                e.stopPropagation();
                go(1);
              }}
              className="absolute right-3 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-primary/40 bg-background/60 text-primary hover:bg-primary hover:text-primary-foreground sm:flex"
            >
              <ChevronRight />
            </button>
          </>
        )}
      </div>
      <p className="px-5 pb-6 text-center text-sm text-foreground/80">{it.alt}</p>
    </div>
  );
}
