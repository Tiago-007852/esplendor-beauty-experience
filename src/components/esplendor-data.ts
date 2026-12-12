const files = import.meta.glob<{ url: string }>("../assets/*.asset.json", { eager: true, import: "default" });

export function img(name: string): string {
  const found = files[`../assets/esplendor-${name}.jpg.asset.json`];
  if (!found) throw new Error(`Imagem em falta: ${name}`);
  return found.url;
}

export const WHATSAPP = "244973501560";
export const PHONE_DISPLAY = "+244 973 501 560";

export type Section = {
  id: string;
  name: string;
  tagline: string;
  description: string;
  services: string[];
  photos: { src: string; alt: string }[];
  menus: { src: string; alt: string }[];
};

const p = (n: string, alt: string) => ({ src: img(n), alt });

export const SECTIONS: Section[] = [
  {
    id: "cabeleireiro",
    name: "Cabeleireiro",
    tagline: "A arte de transformar o seu cabelo",
    description: "Tranças, twists, brushing, deslize, coloração, perucas, aplicações, mise e tratamentos — feitos por mãos experientes num espaço de mármore e ouro.",
    services: ["Tranças & Twists", "Brushing & Deslize", "Coloração", "Perucas & Jubas", "Aplicações & Mise", "Tratamentos", "Boby americano", "Puxinho de gel & Penteados", "Lavagem"],
    photos: [
      p("poster-cabeleireiro", "Poster do Cabeleireiro Esplendor"),
      p("cabeleireiro-estacoes-espelhos", "Estações de cabeleireiro com espelhos dourados"),
      p("cabeleireiro-secador-estacoes", "Secador e estações do cabeleireiro"),
    ],
    menus: [
      p("menu-twists-trancas", "Preçário de twists e tranças"),
      p("menu-boby-americano-desmanchos", "Preçário de boby americano e desmanchos"),
      p("menu-brushing-deslize", "Preçário de brushing e deslize"),
      p("menu-coloracao", "Preçário de coloração"),
      p("menu-aplicacoes-mise-tratamento", "Preçário de aplicações, mise e tratamento"),
      p("menu-perucas-alongamento", "Preçário de perucas e alongamento"),
      p("menu-perucas-jubas-aplicacoes", "Preçário de perucas, jubas e aplicações"),
      p("menu-puxinho-gel-penteados", "Preçário de puxinho de gel e penteados"),
    ],
  },
  {
    id: "trancas-infantis",
    name: "Tranças Infantis",
    tagline: "Carinho e paciência para os mais pequenos",
    description: "Tranças naturais e penteados infantis feitos com delicadeza, para crianças saírem a sentir-se especiais.",
    services: ["Tranças naturais", "Tranças infantis", "Penteados infantis"],
    photos: [p("sala-espera-sofa-veludo", "Sala de espera com sofá de veludo")],
    menus: [p("menu-trancas-naturais-infantis", "Preçário de tranças naturais e infantis")],
  },
  {
    id: "barbearia",
    name: "Barbearia",
    tagline: "Estilo e precisão para Eles",
    description: "Cortes, barba e cuidados masculinos num ambiente reservado e elegante.",
    services: ["Corte de cabelo", "Barba", "Desenhos", "Tratamentos masculinos"],
    photos: [
      p("poster-barbearia", "Poster da Barbearia Esplendor"),
      p("barbearia-estacoes", "Estações da barbearia"),
      p("barbearia-moveis", "Mobiliário da barbearia"),
    ],
    menus: [p("menu-barbearia", "Preçário da barbearia")],
  },
  {
    id: "manicure",
    name: "Manicure & Pedicure",
    tagline: "Mãos e pés impecáveis",
    description: "Unhas, gel, poligel, pedicure e cílios, com cadeiras de pedicure confortáveis para relaxar enquanto cuidamos de si.",
    services: ["Manicure", "Unhas de gel", "Poligel", "Pedicure", "Cílios"],
    photos: [
      p("poster-area-manicure", "Poster da Área de Manicure"),
      p("manicure-pedicure-cadeiras", "Cadeiras de manicure e pedicure"),
    ],
    menus: [
      p("menu-manicure-unhas-gel", "Preçário de manicure e unhas de gel"),
      p("menu-poligel-pedicure-cilios", "Preçário de poligel, pedicure e cílios"),
    ],
  },
  {
    id: "spa",
    name: "Spa",
    tagline: "O seu refúgio de bem-estar",
    description: "Massagens, limpezas faciais, banhos, tratamento de acne, depilação e o pacote Adeus Olheiras.",
    services: ["Massagens", "Limpeza facial", "Banhos", "Tratamento de acne", "Depilação", "Adeus Olheiras"],
    photos: [
      p("poster-precario-spa", "Poster do Preçário do Spa"),
      p("spa-sala-amarela-poltronas", "Sala do spa com poltronas"),
      p("spa-poltronas-mesa", "Poltronas e mesa do spa"),
      p("spa-equipamento-facial", "Equipamento facial do spa"),
    ],
    menus: [
      p("menu-spa-massagens-faciais", "Preçário de massagens e faciais"),
      p("menu-spa-acnes-depilacao", "Preçário de acne e depilação"),
      p("menu-spa-adeus-olheiras", "Pacote Adeus Olheiras"),
    ],
  },
  {
    id: "maquilhagem",
    name: "Maquilhagem",
    tagline: "Realce a sua beleza natural",
    description: "Maquilhagem para o dia a dia, eventos e ocasiões especiais, com lavagem e preparação incluídas no menu.",
    services: ["Maquilhagem social", "Maquilhagem para eventos", "Lavagem"],
    photos: [p("interior-rececao-spa-varanda", "Receção e varanda do salão")],
    menus: [p("menu-lavagem-maquilhagem", "Preçário de lavagem e maquilhagem")],
  },
  {
    id: "pacotes",
    name: "Pacotes Meu Dia",
    tagline: "Um dia inteiro só para si",
    description: "Pacotes completos para Elas e para Eles: o melhor da Esplendor num só dia.",
    services: ["Meu Dia para Elas", "Meu Dia para Eles"],
    photos: [p("bar-bebidas", "Bar de bebidas do salão")],
    menus: [p("menu-pacotes-meu-dia", "Pacotes Meu Dia para Elas e Eles")],
  },
  {
    id: "noivas",
    name: "Noivas",
    tagline: "O dia mais bonito merece o melhor",
    description: "Pacotes para noivas, damas e madrinhas, incluindo os menus Brindal e Brindal Premium.",
    services: ["Pacote Noiva", "Damas & Madrinhas", "Menu Brindal", "Menu Brindal Premium"],
    photos: [p("interior-rececao-escadaria", "Receção e escadaria do salão")],
    menus: [
      p("menu-pacotes-noivas", "Pacotes para noivas e damas"),
      p("menu-brindal", "Menu Brindal"),
      p("menu-brindal-premium", "Menu Brindal Premium"),
      p("menu-brindal-premium-2", "Menu Brindal Premium, segunda versão"),
      p("menu-brindal-premium-noiva-madrinha", "Brindal Premium Noiva e Madrinha"),
    ],
  },
];

export const HERO = img("interior-vista-aerea-salao");

export function buildWhatsAppLink(o: { sections: string[]; name: string; date: string; time: string; note: string }): string {
  const lines = [
    "Olá, Esplendor! ✨",
    `Gostaria de agendar uma visita${o.name ? `. O meu nome é ${o.name}` : ""}.`,
    `Secção: ${o.sections.join(", ")}`,
  ];
  if (o.date) lines.push(`Data preferida: ${o.date.split("-").reverse().join("/")}`);
  if (o.time) lines.push(`Hora preferida: ${o.time}`);
  if (o.note) lines.push(`Observações: ${o.note}`);
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(lines.join("\n"))}`;
}
