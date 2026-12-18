import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { BookingDialog } from "@/components/BookingDialog";
import { PriceList } from "@/components/PriceList";
import { HERO, PHONE_DISPLAY, SECTIONS, WHATSAPP, img } from "@/components/esplendor-data";
import {
  Counter,
  GoldCarousel,
  GoldDust,
  HeroSlideshow,
  Lightbox,
  Marquee,
  Reveal,
  Splash,
  type Pic,
} from "@/components/esplendor-motion";
import logo from "@/assets/brand/esplendor-logo.png";
import emblem from "@/assets/brand/esplendor-emblema.png";
import infinity from "@/assets/brand/esplendor-infinito.png";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Esplendor – Salão de Beleza | Cabeleireiro, Spa, Barbearia" },
      {
        name: "description",
        content:
          "Cabeleireiro, tranças, barbearia, manicure, spa, maquilhagem e noivas. Agende a sua visita à Esplendor online, escolhendo o dia e a hora.",
      },
      { property: "og:title", content: "Esplendor – Salão de Beleza" },
      {
        property: "og:description",
        content: "Beleza, luxo e bem-estar. Agende a sua visita online.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const SPACE: Pic[] = [
  ["interior-vista-aerea-salao", "Vista geral do salão"],
  ["interior-rececao-escadaria", "Receção com escadaria"],
  ["sala-espera-sofa-veludo", "Sala de espera em veludo"],
  ["bar-bebidas", "Bar de bebidas"],
  ["interior-rececao-spa-varanda", "Receção e varanda"],
  ["cabeleireiro-estacoes-espelhos", "Estações com espelhos dourados"],
  ["spa-sala-amarela-poltronas", "Sala do spa"],
  ["barbearia-estacoes", "Barbearia"],
  ["manicure-pedicure-cadeiras", "Cadeiras de manicure e pedicure"],
].map(([n, alt]) => ({ src: img(n!), alt: alt! }));

const HERO_SLIDES: Pic[] = [{ src: HERO, alt: "Vista do salão Esplendor" }, ...SPACE.slice(1, 6)];

const MARQUEE = [
  "Cabeleireiro",
  "Tranças & Twists",
  "Barbearia",
  "Spa",
  "Manicure & Pedicure",
  "Maquilhagem",
  "Noivas",
  "Pacotes Meu Dia",
  "Coloração",
  "Massagens",
];

// Bento layout: these cards span two columns so the 4-column grid closes in 3 full rows.
const WIDE = [0, 5, 6, 7];

const TOTAL_SERVICES = SECTIONS.reduce((a, s) => a + s.services.length, 0);
const TOTAL_MENUS = SECTIONS.reduce((a, s) => a + s.menus.length, 0);

function Index() {
  const [open, setOpen] = useState(false);
  const [initial, setInitial] = useState<string | null>(null);
  const [box, setBox] = useState<{ items: Pic[]; index: number } | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const book = (s: string | null = null) => {
    setInitial(s);
    setOpen(true);
  };
  const close = useCallback(() => setOpen(false), []);
  const view = (items: Pic[]) => (index: number) => setBox({ items, index });

  useEffect(() => {
    const on = () => {
      const h = document.documentElement;
      setScrolled(h.scrollTop > 40);
      setProgress(h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight));
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <div className="min-h-screen overflow-x-clip bg-background text-foreground">
      <Splash logo={logo} />

      {/* scroll progress */}
      <div
        className="fixed inset-x-0 top-0 z-50 h-0.5 origin-left bg-gold"
        style={{ transform: `scaleX(${progress})` }}
      />

      <header
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${scrolled ? "border-b border-border bg-background/85 backdrop-blur-xl" : "bg-linear-to-b from-background/80 to-transparent"}`}
      >
        <div
          className={`mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 transition-all duration-500 ${scrolled ? "py-2" : "py-4"}`}
        >
          <a href="#inicio" aria-label="Esplendor – início" className="shrink-0">
            <img
              src={logo}
              alt="Esplendor – Salão de Beleza"
              className={`w-auto transition-all duration-500 ${scrolled ? "h-12" : "h-16 sm:h-20"}`}
            />
          </a>
          <nav className="hidden gap-6 text-[11px] uppercase tracking-[0.22em] text-muted-foreground xl:flex">
            {SECTIONS.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="group relative py-1 transition hover:text-primary"
              >
                {s.name}
                <span className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-gold transition duration-500 group-hover:scale-x-100" />
              </a>
            ))}
          </nav>
          <button
            onClick={() => book()}
            className="btn-gold shrink-0 bg-gold px-5 py-3 text-xs font-medium uppercase tracking-[0.2em] text-primary-foreground sm:px-7"
          >
            Agendar
          </button>
        </div>
        <nav
          className={`no-scrollbar flex gap-5 overflow-x-auto px-5 pb-2.5 text-[11px] uppercase tracking-[0.2em] text-muted-foreground xl:hidden ${scrolled ? "border-t border-border pt-2.5" : "pt-1"}`}
        >
          {SECTIONS.map((s) => (
            <a key={s.id} href={`#${s.id}`} className="shrink-0 hover:text-primary">
              {s.name}
            </a>
          ))}
        </nav>
      </header>

      {/* HERO */}
      <section id="inicio" className="relative flex min-h-[100svh] items-center overflow-hidden">
        <HeroSlideshow slides={HERO_SLIDES} />
        <div className="absolute inset-0 bg-linear-to-t from-background via-background/55 to-background/40" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_20%,oklch(0.13_0.005_80/0.85)_85%)]" />
        <GoldDust />
        <div className="relative mx-auto flex w-full max-w-7xl flex-col items-center px-5 pb-32 pt-36 text-center">
          <p
            className="text-[11px] uppercase tracking-[0.5em] text-primary"
            style={{ animation: "fade-up 1s ease 1.7s both" }}
          >
            Beleza · Luxo · Bem-estar
          </p>
          <div
            className="logo-shine mt-6"
            style={
              {
                "--logo-src": `url(${logo})`,
                animation: "logo-in 1.6s cubic-bezier(0.2,0.7,0.2,1) 1.8s both",
              } as CSSProperties
            }
          >
            <img
              src={logo}
              alt="Esplendor – Salão de Beleza"
              className="w-[min(78vw,30rem)] drop-shadow-[0_10px_40px_rgba(0,0,0,0.7)]"
              style={{ animation: "glow 4s ease-in-out infinite" }}
            />
          </div>
          <p
            className="mt-8 max-w-xl text-lg font-light text-foreground/90 sm:text-xl"
            style={{ animation: "fade-up 1s ease 2.2s both" }}
          >
            Cabeleireiro, barbearia, spa, manicure, maquilhagem e noivas: um só lugar onde a beleza
            é tratada como <em className="font-display text-2xl text-gold-shimmer">arte</em>.
          </p>
          <div
            className="mt-10 flex flex-wrap justify-center gap-4"
            style={{ animation: "fade-up 1s ease 2.4s both" }}
          >
            <button
              onClick={() => book()}
              className="btn-gold bg-gold px-9 py-4 text-sm font-medium uppercase tracking-[0.2em] text-primary-foreground"
            >
              Agendar visita
            </button>
            <a
              href="#seccoes"
              className="border border-primary/60 px-9 py-4 text-sm uppercase tracking-[0.2em] text-primary backdrop-blur-sm transition hover:bg-primary/10"
            >
              Ver secções
            </a>
          </div>
        </div>
        <a
          href="#seccoes"
          aria-label="Descer"
          className="absolute bottom-0 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 text-[10px] uppercase tracking-[0.4em] text-muted-foreground [@media(min-height:860px)]:sm:flex"
        >
          Descubra
          <span className="relative h-12 w-px overflow-hidden bg-foreground/20">
            <span
              className="absolute inset-x-0 top-0 h-1/2 bg-gold"
              style={{ animation: "scroll-cue 2s ease-in-out infinite" }}
            />
          </span>
        </a>
      </section>

      <Marquee items={MARQUEE} />

      {/* SECTIONS SHOWCASE */}
      <section id="seccoes" className="noise scroll-mt-24 py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-5">
          <Reveal className="mx-auto max-w-2xl text-center">
            <img src={emblem} alt="" className="mx-auto h-16 w-auto opacity-90" />
            <p className="mt-6 text-[11px] uppercase tracking-[0.45em] text-primary">
              O que fazemos
            </p>
            <h2 className="mt-4 font-display text-5xl sm:text-6xl">
              Oito mundos de <span className="italic text-gold-shimmer">beleza</span>
            </h2>
            <div className="gold-rule mx-auto mt-8 w-24" />
          </Reveal>
          <div className="mt-16 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {SECTIONS.map((s, i) => (
              <Reveal
                key={s.id}
                delay={(i % 4) * 110}
                className={WIDE.includes(i) ? "col-span-2" : ""}
              >
                <a
                  href={`#${s.id}`}
                  className={`group gold-frame relative block overflow-hidden ${WIDE.includes(i) ? "aspect-[16/10] lg:aspect-[33/20]" : "aspect-[3/4] lg:aspect-[4/5]"}`}
                >
                  <img
                    src={s.photos[0]!.src}
                    alt={s.photos[0]!.alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-[1400ms] ease-out group-hover:scale-110"
                  />
                  <span className="absolute inset-0 bg-linear-to-t from-background via-background/30 to-transparent transition duration-700 group-hover:via-background/10" />
                  <span className="absolute inset-x-0 bottom-0 p-4 text-left sm:p-6">
                    <span className="block text-[10px] uppercase tracking-[0.35em] text-primary">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="mt-1 block font-display text-2xl leading-tight sm:text-3xl">
                      {s.name}
                    </span>
                    <span className="mt-2 block max-h-0 overflow-hidden text-xs text-foreground/75 opacity-0 transition-all duration-700 group-hover:max-h-16 group-hover:opacity-100 sm:text-sm">
                      {s.tagline}
                    </span>
                  </span>
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* THE SPACE */}
      <section className="relative overflow-hidden border-t border-border bg-card py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-5">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-center">
            <Reveal>
              <p className="text-[11px] uppercase tracking-[0.45em] text-primary">O espaço</p>
              <h2 className="mt-4 font-display text-5xl leading-[1.05] sm:text-6xl">
                Luxo em <span className="italic text-gold-shimmer">cada</span> detalhe
              </h2>
              <div className="gold-rule mt-8 w-24" />
              <p className="mt-8 font-light leading-relaxed text-muted-foreground">
                Mármore, ouro e veludo. Da receção à sala de espera, cada canto da Esplendor foi
                pensado para que se sinta especial desde o primeiro momento.
              </p>
              <dl className="mt-12 grid grid-cols-3 gap-6 border-t border-border pt-8">
                {[
                  [SECTIONS.length, "Secções"],
                  [TOTAL_SERVICES, "Serviços"],
                  [TOTAL_MENUS, "Menus"],
                ].map(([v, l]) => (
                  <div key={l as string}>
                    <dt className="font-display text-5xl text-gold">
                      <Counter to={v as number} />
                    </dt>
                    <dd className="mt-1 text-[11px] uppercase tracking-[0.3em] text-muted-foreground">
                      {l}
                    </dd>
                  </div>
                ))}
              </dl>
            </Reveal>
            <Reveal delay={150}>
              <GoldCarousel
                items={SPACE}
                onOpen={view(SPACE)}
                slideClass="basis-[85%] sm:basis-[60%]"
                imgClass="aspect-[4/5]"
                autoplay={4000}
              />
            </Reveal>
          </div>
        </div>
      </section>

      {/* EACH SECTION */}
      {SECTIONS.map((s, i) => {
        const flip = i % 2 === 1;
        return (
          <section
            key={s.id}
            id={s.id}
            className={`relative scroll-mt-28 overflow-hidden border-t border-border py-24 sm:py-32 ${flip ? "bg-card" : ""}`}
          >
            <span
              aria-hidden
              className={`pointer-events-none absolute top-10 select-none font-display text-[11rem] leading-none text-transparent [-webkit-text-stroke:1px_oklch(0.78_0.12_82/0.14)] sm:text-[16rem] ${flip ? "left-4" : "right-4"}`}
            >
              {String(i + 1).padStart(2, "0")}
            </span>
            <div className="relative mx-auto max-w-7xl px-5">
              <div
                className={`grid gap-12 lg:grid-cols-2 lg:items-center ${flip ? "lg:[&>*:first-child]:order-2" : ""}`}
              >
                <Reveal>
                  <p className="text-[11px] uppercase tracking-[0.45em] text-primary">
                    {String(i + 1).padStart(2, "0")} — {s.tagline}
                  </p>
                  <h2 className="mt-4 font-display text-5xl leading-[1.05] sm:text-7xl">
                    {s.name}
                  </h2>
                  <div className="gold-rule mt-8 w-24" />
                  <p className="mt-8 font-light leading-relaxed text-muted-foreground">
                    {s.description}
                  </p>
                  <ul className="mt-8 flex flex-wrap gap-2">
                    {s.services.map((x, k) => (
                      <li
                        key={x}
                        className="reveal is-in rounded-full border border-primary/30 bg-background/40 px-4 py-1.5 text-sm text-foreground/85 transition hover:border-primary hover:text-primary"
                        style={{ transitionDelay: `${k * 40}ms` }}
                      >
                        {x}
                      </li>
                    ))}
                  </ul>
                  <button
                    onClick={() => book(s.name)}
                    className="btn-gold mt-10 bg-gold px-8 py-4 text-sm font-medium uppercase tracking-[0.2em] text-primary-foreground"
                  >
                    Agendar {s.name}
                  </button>
                </Reveal>
                <Reveal delay={150}>
                  {s.photos.length > 1 ? (
                    <GoldCarousel
                      items={s.photos}
                      onOpen={view(s.photos)}
                      slideClass="basis-[88%] sm:basis-[75%]"
                      imgClass="aspect-[4/5]"
                      autoplay={5000}
                    />
                  ) : (
                    <button
                      onClick={() => view(s.photos)(0)}
                      className="group gold-frame relative block aspect-[4/5] w-full overflow-hidden sm:aspect-[5/4]"
                    >
                      <img
                        src={s.photos[0]!.src}
                        alt={s.photos[0]!.alt}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-[1400ms] group-hover:scale-110"
                      />
                      <span className="absolute inset-0 bg-linear-to-t from-background/70 to-transparent" />
                    </button>
                  )}
                </Reveal>
              </div>

              <Reveal className="mt-20">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <h3 className="font-display text-3xl text-gold sm:text-4xl">
                      Serviços & Preços
                    </h3>
                    <p className="mt-2 text-sm text-muted-foreground">
                      Valores em Kwanzas (Kz). Veja os horários livres e agende online; dúvidas pelo
                      WhatsApp.
                    </p>
                  </div>
                </div>
                <div className="mt-8">
                  <PriceList sectionId={s.id} />
                </div>
                <p className="mt-12 text-[11px] uppercase tracking-[0.35em] text-muted-foreground">
                  Menus originais — toque para ampliar
                </p>
                <div className="mt-5">
                  {s.menus.length > 1 ? (
                    <GoldCarousel
                      items={s.menus}
                      onOpen={view(s.menus)}
                      slideClass="basis-[70%] sm:basis-1/3 lg:basis-1/4"
                      imgClass="aspect-[3/4]"
                      autoplay={false}
                    />
                  ) : (
                    <button
                      onClick={() => view(s.menus)(0)}
                      className="group gold-frame relative block aspect-[3/4] w-[70%] overflow-hidden sm:w-1/3 lg:w-1/4"
                    >
                      <img
                        src={s.menus[0]!.src}
                        alt={s.menus[0]!.alt}
                        loading="lazy"
                        className="h-full w-full object-cover object-top transition duration-[1200ms] group-hover:scale-110"
                      />
                      <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-background/90 to-transparent p-4 text-left text-sm">
                        {s.menus[0]!.alt}
                      </span>
                    </button>
                  )}
                </div>
              </Reveal>
            </div>
          </section>
        );
      })}

      {/* FINAL CTA */}
      <section className="relative overflow-hidden border-t border-border py-32 text-center">
        <img
          src={HERO}
          alt=""
          aria-hidden
          className="absolute inset-0 h-full w-full object-cover opacity-20"
          style={{ animation: "kenburns 20s ease-in-out infinite alternate" }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,oklch(0.13_0.005_80/0.6),oklch(0.13_0.005_80)_75%)]" />
        <GoldDust count={18} />
        <Reveal className="relative mx-auto max-w-3xl px-5">
          <img
            src={infinity}
            alt=""
            className="mx-auto w-56 sm:w-72"
            style={{ animation: "glow 4s ease-in-out infinite" }}
          />
          <h2 className="mt-10 font-display text-5xl italic text-gold-shimmer sm:text-7xl">
            A sua visita espera por si
          </h2>
          <p className="mt-6 font-light text-muted-foreground">
            Escolha a secção, o dia e a hora livre, e confirme em segundos.
          </p>
          <button
            onClick={() => book()}
            className="btn-gold mt-10 bg-gold px-12 py-5 text-sm font-medium uppercase tracking-[0.25em] text-primary-foreground"
          >
            Agendar visita
          </button>
        </Reveal>
      </section>

      <footer className="border-t border-border bg-card py-14">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-8 px-5 text-sm text-muted-foreground">
          <img src={logo} alt="Esplendor – Salão de Beleza" className="h-24 w-auto" />
          <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-[11px] uppercase tracking-[0.2em]">
            {SECTIONS.map((s) => (
              <a key={s.id} href={`#${s.id}`} className="hover:text-primary">
                {s.name}
              </a>
            ))}
          </nav>
          <div className="gold-rule is-in w-24" />
          <div className="flex flex-col items-center gap-2 sm:flex-row sm:gap-6">
            <a
              href={`https://wa.me/${WHATSAPP}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-primary"
            >
              Dúvidas? WhatsApp {PHONE_DISPLAY}
            </a>
            <span className="hidden sm:inline">·</span>
            <span>© {new Date().getFullYear()} Esplendor – Salão de Beleza</span>
            <a
              href="/admin"
              aria-label="Área administrativa"
              title="Área administrativa"
              className="opacity-30 transition hover:text-primary hover:opacity-100"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-3 w-3"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden
              >
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
            </a>
          </div>
        </div>
      </footer>

      <a
        href={`https://wa.me/${WHATSAPP}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Dúvidas? Fale connosco no WhatsApp"
        title="Dúvidas? Fale connosco no WhatsApp"
        className="fixed bottom-5 right-5 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-gold text-primary-foreground shadow-[0_10px_30px_-5px_oklch(0.78_0.12_82/0.6)] transition hover:scale-110"
      >
        <span
          aria-hidden
          className="absolute inset-0 rounded-full bg-gold"
          style={{ animation: "pulse-ring 2.2s ease-out infinite" }}
        />
        <svg viewBox="0 0 24 24" className="relative h-7 w-7" fill="currentColor">
          <path d="M17.5 14.4c-.3-.1-1.8-.9-2-1s-.5-.1-.7.1-.8 1-.9 1.2-.3.2-.6.1a8 8 0 0 1-4-3.5c-.3-.5.3-.5.9-1.6.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6a1.1 1.1 0 0 0-.8.4 3.4 3.4 0 0 0-1 2.5 6 6 0 0 0 1.2 3.1 13.4 13.4 0 0 0 5.2 4.6c1.9.8 2.7.9 3.6.7a3.1 3.1 0 0 0 2-1.4 2.5 2.5 0 0 0 .2-1.4c-.1-.1-.3-.2-.6-.3zM12 21.8a9.8 9.8 0 0 1-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1 1 12 21.8zM12 0a12 12 0 0 0-10.3 18L0 24l6.2-1.6A12 12 0 1 0 12 0z" />
        </svg>
      </a>

      {box && (
        <Lightbox
          items={box.items}
          index={box.index}
          onClose={() => setBox(null)}
          onIndex={(index) => setBox((b) => (b ? { ...b, index } : b))}
        />
      )}

      <BookingDialog open={open} initial={initial} onClose={close} />
    </div>
  );
}
