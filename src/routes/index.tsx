import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useState } from "react";
import { BookingDialog } from "@/components/BookingDialog";
import { HERO, PHONE_DISPLAY, SECTIONS, WHATSAPP, img } from "@/components/esplendor-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Esplendor – Salão de Beleza | Cabeleireiro, Spa, Barbearia" },
      { name: "description", content: "Cabeleireiro, tranças, barbearia, manicure, spa, maquilhagem e noivas. Agende a sua visita à Esplendor pelo WhatsApp." },
      { property: "og:title", content: "Esplendor – Salão de Beleza" },
      { property: "og:description", content: "Beleza, luxo e bem-estar. Agende pelo WhatsApp." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [open, setOpen] = useState(false);
  const [initial, setInitial] = useState<string | null>(null);
  const [zoom, setZoom] = useState<{ src: string; alt: string } | null>(null);
  const book = (s: string | null = null) => { setInitial(s); setOpen(true); };
  const close = useCallback(() => setOpen(false), []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="fixed inset-x-0 top-0 z-40 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4">
          <a href="#inicio" className="font-display text-2xl italic text-gold sm:text-3xl">Esplendor</a>
          <nav className="hidden gap-6 text-xs uppercase tracking-[0.2em] text-muted-foreground lg:flex">
            {SECTIONS.map((s) => <a key={s.id} href={`#${s.id}`} className="hover:text-primary">{s.name}</a>)}
          </nav>
          <button onClick={() => book()} className="shrink-0 bg-gold px-4 py-2.5 text-xs font-medium uppercase tracking-[0.2em] text-primary-foreground sm:px-6">Agendar</button>
        </div>
        <nav className="flex gap-5 overflow-x-auto border-t border-border px-5 py-2.5 text-xs uppercase tracking-[0.2em] text-muted-foreground lg:hidden">
          {SECTIONS.map((s) => <a key={s.id} href={`#${s.id}`} className="shrink-0 hover:text-primary">{s.name}</a>)}
        </nav>
      </header>

      <section id="inicio" className="relative flex min-h-[100svh] items-end overflow-hidden">
        <img src={HERO} alt="Vista do salão Esplendor" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-linear-to-t from-background via-background/60 to-background/20" />
        <div className="relative mx-auto w-full max-w-7xl px-5 pb-20 pt-40">
          <p className="text-xs uppercase tracking-[0.4em] text-primary">Salão de Beleza</p>
          <h1 className="mt-4 font-display text-7xl italic leading-none text-gold sm:text-8xl md:text-9xl">Esplendor</h1>
          <p className="mt-6 max-w-xl text-lg font-light text-foreground/85">Cabeleireiro, barbearia, spa, manicure, maquilhagem e noivas — um só lugar onde a beleza é tratada como arte.</p>
          <div className="mt-10 flex flex-wrap gap-4">
            <button onClick={() => book()} className="bg-gold px-8 py-4 text-sm font-medium uppercase tracking-[0.2em] text-primary-foreground">Agendar visita</button>
            <a href="#cabeleireiro" className="border border-primary/60 px-8 py-4 text-sm uppercase tracking-[0.2em] text-primary hover:bg-primary/10">Ver secções</a>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-24">
        <div className="grid gap-12 md:grid-cols-2 md:items-center">
          <div>
            <p className="text-xs uppercase tracking-[0.4em] text-primary">O espaço</p>
            <h2 className="mt-4 font-display text-5xl">Luxo em cada detalhe</h2>
            <p className="mt-6 font-light leading-relaxed text-muted-foreground">Mármore, ouro e veludo. Da receção à sala de espera, cada canto da Esplendor foi pensado para que se sinta especial desde o primeiro momento.</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[["interior-rececao-escadaria", "Receção com escadaria"], ["sala-espera-sofa-veludo", "Sala de espera"], ["bar-bebidas", "Bar de bebidas"], ["interior-rececao-spa-varanda", "Receção e varanda"]].map(([n, a]) => (
              <button key={n} onClick={() => setZoom({ src: img(n!), alt: a! })} className="aspect-square overflow-hidden">
                <img src={img(n!)} alt={a} loading="lazy" className="h-full w-full object-cover transition duration-700 hover:scale-105" />
              </button>
            ))}
          </div>
        </div>
      </section>

      {SECTIONS.map((s, i) => (
        <section key={s.id} id={s.id} className={`scroll-mt-32 border-t border-border py-24 ${i % 2 ? "bg-card" : ""}`}>
          <div className="mx-auto max-w-7xl px-5">
            <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
              <div>
                <p className="text-xs uppercase tracking-[0.4em] text-primary">{String(i + 1).padStart(2, "0")} — {s.tagline}</p>
                <h2 className="mt-4 font-display text-5xl sm:text-6xl">{s.name}</h2>
                <p className="mt-6 font-light leading-relaxed text-muted-foreground">{s.description}</p>
                <ul className="mt-8 flex flex-wrap gap-2">
                  {s.services.map((x) => <li key={x} className="border border-border px-3 py-1.5 text-sm text-foreground/85">{x}</li>)}
                </ul>
                <button onClick={() => book(s.name)} className="mt-10 bg-gold px-8 py-4 text-sm font-medium uppercase tracking-[0.2em] text-primary-foreground">Agendar {s.name}</button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {s.photos.map((ph, j) => (
                  <button key={ph.src} onClick={() => setZoom(ph)} className={`overflow-hidden ${j === 0 && s.photos.length !== 2 ? "col-span-2 aspect-[16/10]" : "aspect-[4/5]"}`}>
                    <img src={ph.src} alt={ph.alt} loading="lazy" className="h-full w-full object-cover transition duration-700 hover:scale-105" />
                  </button>
                ))}
              </div>
            </div>
            <h3 className="mt-16 font-display text-3xl text-gold">Serviços & Preços</h3>
            <p className="mt-2 text-sm text-muted-foreground">Toque num menu para ver em tamanho grande.</p>
            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {s.menus.map((m) => (
                <button key={m.src} onClick={() => setZoom(m)} className="group border border-border p-2 transition hover:border-primary">
                  <img src={m.src} alt={m.alt} loading="lazy" className="aspect-[3/4] w-full object-cover object-top" />
                  <span className="mt-2 block text-left text-xs text-muted-foreground group-hover:text-primary">{m.alt}</span>
                </button>
              ))}
            </div>
          </div>
        </section>
      ))}

      <section className="border-t border-border py-28 text-center">
        <div className="mx-auto max-w-2xl px-5">
          <h2 className="font-display text-5xl italic text-gold sm:text-6xl">A sua visita espera por si</h2>
          <p className="mt-6 font-light text-muted-foreground">Escolha a secção, diga-nos o dia e finalize no WhatsApp.</p>
          <button onClick={() => book()} className="mt-10 bg-gold px-10 py-5 text-sm font-medium uppercase tracking-[0.2em] text-primary-foreground">Agendar visita</button>
        </div>
      </section>

      <footer className="border-t border-border py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 text-sm text-muted-foreground sm:flex-row">
          <span className="font-display text-2xl italic text-gold">Esplendor</span>
          <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer" className="hover:text-primary">WhatsApp {PHONE_DISPLAY}</a>
          <span>© {new Date().getFullYear()} Esplendor – Salão de Beleza</span>
        </div>
      </footer>

      <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer" aria-label="Falar no WhatsApp"
        className="fixed bottom-5 right-5 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-gold text-primary-foreground shadow-lg">
        <svg viewBox="0 0 24 24" className="h-7 w-7" fill="currentColor"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1s-.5-.1-.7.1-.8 1-.9 1.2-.3.2-.6.1a8 8 0 0 1-4-3.5c-.3-.5.3-.5.9-1.6.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6a1.1 1.1 0 0 0-.8.4 3.4 3.4 0 0 0-1 2.5 6 6 0 0 0 1.2 3.1 13.4 13.4 0 0 0 5.2 4.6c1.9.8 2.7.9 3.6.7a3.1 3.1 0 0 0 2-1.4 2.5 2.5 0 0 0 .2-1.4c-.1-.1-.3-.2-.6-.3zM12 21.8a9.8 9.8 0 0 1-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1 1 12 21.8zM12 0a12 12 0 0 0-10.3 18L0 24l6.2-1.6A12 12 0 1 0 12 0z"/></svg>
      </a>

      {zoom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/95 p-4" onClick={() => setZoom(null)}>
          <button aria-label="Fechar" className="absolute right-5 top-4 text-4xl text-primary">×</button>
          <img src={zoom.src} alt={zoom.alt} className="max-h-full max-w-full object-contain" />
        </div>
      )}

      <BookingDialog open={open} initial={initial} onClose={close} />
    </div>
  );
}
