import { useState } from "react";
import { PRICES } from "./esplendor-prices";

const COLLAPSED_ITEMS = 24;

export function PriceList({ sectionId }: { sectionId: string }) {
  const groups = PRICES[sectionId] ?? [];
  const [open, setOpen] = useState(false);
  if (!groups.length) return null;

  const total = groups.reduce((a, g) => a + g.items.length, 0);
  const collapsible = total > COLLAPSED_ITEMS + 6;
  let shown = 0;
  const visible = !collapsible || open
    ? groups
    : groups.filter((g) => {
        if (shown >= COLLAPSED_ITEMS) return false;
        shown += g.items.length;
        return true;
      });

  return (
    <div>
      <div className="columns-1 gap-6 md:columns-2 lg:gap-8">
        {visible.map((g) => (
          <div
            key={g.title}
            className="mb-6 break-inside-avoid border border-primary/20 bg-background/50 p-6 backdrop-blur-sm transition hover:border-primary/45 sm:p-7"
          >
            <h4 className="font-display text-2xl text-gold">{g.title}</h4>
            {g.note && <p className="mt-1 text-xs italic text-muted-foreground">{g.note}</p>}
            <div className="gold-rule is-in mt-3 w-12" />
            <ul className="mt-4 space-y-3">
              {g.items.map((it, k) => (
                <li key={`${it.name}-${k}`}>
                  <div className="flex items-baseline gap-3">
                    <span className="text-[15px] text-foreground/90">{it.name}</span>
                    <span aria-hidden className="min-w-6 flex-1 translate-y-[-3px] border-b border-dotted border-primary/35" />
                    <span className="whitespace-nowrap font-display text-lg text-primary">{it.price}</span>
                  </div>
                  {it.detail && (
                    <p className="mt-0.5 pr-24 text-xs leading-relaxed text-muted-foreground">{it.detail}</p>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {collapsible && (
        <button
          onClick={() => setOpen((o) => !o)}
          className="mt-2 border border-primary/50 px-6 py-3 text-xs uppercase tracking-[0.25em] text-primary transition hover:bg-primary hover:text-primary-foreground"
        >
          {open ? "Mostrar menos" : `Ver todos os ${total} preços`}
        </button>
      )}
    </div>
  );
}
