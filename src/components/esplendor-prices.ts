// Preços transcritos dos menus de serviços da Esplendor (valores em Kwanzas).
export type PriceItem = { name: string; price: string; detail?: string };
export type PriceGroup = { title: string; note?: string; items: PriceItem[] };

export const PRICES: Record<string, PriceGroup[]> = {
  "cabeleireiro": [
    {
      "title": "Twists & Tranças",
      "items": [
        {
          "name": "Twist curto",
          "price": "12.000 Kz"
        },
        {
          "name": "Twist médio",
          "price": "15.000 Kz"
        },
        {
          "name": "Twist comprido",
          "price": "20.000 Kz"
        },
        {
          "name": "Micro twist",
          "price": "25.000 Kz"
        }
      ]
    },
    {
      "title": "Microtwist com postiço sul-africano",
      "items": [
        {
          "name": "Pipoca curto",
          "price": "10.000 Kz"
        },
        {
          "name": "Pipoca médio",
          "price": "12.000 Kz"
        },
        {
          "name": "Pipoca comprido",
          "price": "15.000 Kz"
        },
        {
          "name": "Micro-Luc médio",
          "price": "15.000 Kz"
        },
        {
          "name": "Micro-Luc comprido",
          "price": "25.000 Kz"
        },
        {
          "name": "Twist rústico",
          "price": "18.000 Kz"
        },
        {
          "name": "De mão médio",
          "price": "12.000 Kz"
        },
        {
          "name": "De mão comprido",
          "price": "15.000 Kz"
        },
        {
          "name": "Borboleta médio",
          "price": "10.000 Kz"
        },
        {
          "name": "Borboleta comprido",
          "price": "15.000 Kz"
        }
      ]
    },
    {
      "title": "Boby americano com sanguita",
      "items": [
        {
          "name": "Escamas",
          "price": "10.000 Kz"
        },
        {
          "name": "Enrroladinho médio",
          "price": "15.000 Kz"
        },
        {
          "name": "Enrroladinho comprido grosso",
          "price": "18.000 Kz"
        },
        {
          "name": "Enrroladinho comprido fino",
          "price": "20.000 Kz"
        },
        {
          "name": "Virada americana",
          "price": "8.000 Kz"
        }
      ]
    },
    {
      "title": "Desmanchos de cabelo",
      "items": [
        {
          "name": "Cabelo de costura",
          "price": "1.500 Kz"
        },
        {
          "name": "Fio por fio",
          "price": "3.000 Kz"
        },
        {
          "name": "Tranças grossas",
          "price": "2.500 Kz"
        },
        {
          "name": "Tranças finas",
          "price": "3.500 Kz"
        },
        {
          "name": "Remoção de perucas",
          "price": "2.500 Kz"
        }
      ]
    },
    {
      "title": "Brushing",
      "items": [
        {
          "name": "Brushing simples",
          "price": "3.000 Kz"
        },
        {
          "name": "Brushing médio",
          "price": "4.000 Kz"
        },
        {
          "name": "Brushing comprido",
          "price": "5.000 Kz"
        }
      ]
    },
    {
      "title": "Brushing completo (com lavagem)",
      "items": [
        {
          "name": "Curto",
          "price": "5.000 Kz"
        },
        {
          "name": "Médio",
          "price": "6.500 Kz"
        },
        {
          "name": "Comprido",
          "price": "8.000 Kz"
        }
      ],
      "note": "Cabelo liso, com brilho e mais comprido"
    },
    {
      "title": "Deslize",
      "items": [
        {
          "name": "Soft curto",
          "price": "6.000 Kz"
        },
        {
          "name": "Soft médio",
          "price": "8.000 Kz"
        },
        {
          "name": "Soft comprido",
          "price": "11.000 Kz"
        },
        {
          "name": "Dark Plus (curto, médio, comprido)",
          "price": "15.000 Kz"
        },
        {
          "name": "Dark Normal",
          "price": "12.000 Kz"
        },
        {
          "name": "Dark Normal curto",
          "price": "10.000 Kz"
        },
        {
          "name": "Dark Normal médio",
          "price": "13.000 Kz"
        },
        {
          "name": "Dark Normal comprido",
          "price": "15.000 Kz"
        }
      ]
    },
    {
      "title": "Coloração",
      "items": [
        {
          "name": "Preto",
          "price": "7.000 Kz"
        },
        {
          "name": "Caju (lilás)",
          "price": "12.000 Kz"
        },
        {
          "name": "Loira",
          "price": "10.000 Kz"
        },
        {
          "name": "Platinada",
          "price": "18.000 Kz"
        },
        {
          "name": "Vermelho",
          "price": "12.000 Kz"
        },
        {
          "name": "Castanho",
          "price": "10.000 Kz"
        },
        {
          "name": "Rosa avermelhado",
          "price": "12.000 Kz"
        },
        {
          "name": "Azul",
          "price": "12.000 Kz"
        },
        {
          "name": "Luzes",
          "price": "8.000 Kz"
        },
        {
          "name": "Pontas",
          "price": "5.000 Kz"
        }
      ]
    },
    {
      "title": "Aplicações, mise & tratamento",
      "items": [
        {
          "name": "Aplicação de bainha (com o nosso material)",
          "price": "17.000 Kz"
        },
        {
          "name": "Mise simples",
          "price": "3.000 Kz",
          "detail": "Cabelo ondulado com mais brilho"
        },
        {
          "name": "Mise completo (com lavagem) curto",
          "price": "5.000 Kz"
        },
        {
          "name": "Mise completo (com lavagem) médio",
          "price": "6.500 Kz"
        },
        {
          "name": "Mise completo (com lavagem) comprido",
          "price": "8.000 Kz"
        },
        {
          "name": "Peruca cacheada comprida",
          "price": "6.000 Kz"
        },
        {
          "name": "Com hidratação comprida",
          "price": "8.000 Kz"
        },
        {
          "name": "Tratamento capilar",
          "price": "10.000 Kz",
          "detail": "Cabelo limpo, hidratado e com mais brilho"
        }
      ]
    },
    {
      "title": "Perucas & alongamento",
      "items": [
        {
          "name": "Corte de cabelo diversos na peruca",
          "price": "18.000 Kz"
        },
        {
          "name": "Puxinho com fronte",
          "price": "15.000 Kz",
          "detail": "Estilo mais arrumado e fixo"
        },
        {
          "name": "Aplicação personalizada de corte",
          "price": "12.000 Kz"
        },
        {
          "name": "Aplicação personalizada normal",
          "price": "15.000 Kz"
        },
        {
          "name": "Aplicação personalizada caracóis",
          "price": "15.000 Kz",
          "detail": "Efeito ondulado"
        },
        {
          "name": "Aplicação nigeriana",
          "price": "18.000 Kz"
        },
        {
          "name": "Alongamento capilar curto",
          "price": "10.000 Kz"
        },
        {
          "name": "Alongamento capilar comprido",
          "price": "15.000 Kz"
        }
      ]
    },
    {
      "title": "Perucas, jubas & aplicações",
      "items": [
        {
          "name": "Fitagem com gelatina",
          "price": "7.000 Kz"
        },
        {
          "name": "Dedolise",
          "price": "5.000 Kz"
        },
        {
          "name": "Juba (curto)",
          "price": "12.000 Kz"
        },
        {
          "name": "Juba (comprido)",
          "price": "15.000 Kz"
        },
        {
          "name": "Aplicação xoxo com fronte",
          "price": "20.000 Kz"
        },
        {
          "name": "Aplicação de xoxo sem fronte",
          "price": "15.000 Kz"
        },
        {
          "name": "Aplicação de xoxo com corte",
          "price": "10.000 Kz",
          "detail": "Personalizada ao rosto"
        },
        {
          "name": "Aplicação nigeriana orgânica (com o nosso material)",
          "price": "25.000 Kz"
        },
        {
          "name": "Aplicação nigeriana original",
          "price": "Sob consulta (depende do valor do cabelo)"
        },
        {
          "name": "Costura de perucas com tratamento",
          "price": "15.000 Kz"
        },
        {
          "name": "Costura de peruca com orgência com tratamento",
          "price": "20.000 Kz",
          "detail": "Mais económica e prática"
        }
      ]
    },
    {
      "title": "Puxinho de gel & penteados",
      "items": [
        {
          "name": "Puxinho de gel simples",
          "price": "5.000 Kz"
        },
        {
          "name": "Puxinho de gel com aplicação de jubas",
          "price": "8.000 Kz"
        },
        {
          "name": "Penteado com gel",
          "price": "5.000 Kz",
          "detail": "Fitagem"
        },
        {
          "name": "Penteado com gel",
          "price": "7.000 Kz",
          "detail": "Com o material da cliente"
        },
        {
          "name": "Aplicação fio por fio (com tratamento)",
          "price": "15.000 Kz"
        },
        {
          "name": "Aplicação chocolate (com os nossos materiais)",
          "price": "17.000 Kz"
        },
        {
          "name": "Aplicação chocolate (com o material da cliente)",
          "price": "7.000 Kz"
        },
        {
          "name": "Aplicação com franjas (com o nosso material)",
          "price": "17.000 Kz"
        },
        {
          "name": "Aplicação com franjas (com o material da cliente)",
          "price": "7.000 Kz"
        }
      ]
    }
  ],
  "trancas-infantis": [
    {
      "title": "Tranças de cabelo natural",
      "items": [
        {
          "name": "Tranças de cabelo natural curto",
          "price": "6.000 Kz"
        },
        {
          "name": "Tranças de cabelo natural comprido",
          "price": "8.000 Kz"
        },
        {
          "name": "Cachos permanentes para mulheres",
          "price": "30.000 Kz"
        },
        {
          "name": "Cachos permanentes para homens",
          "price": "22.000 Kz"
        }
      ]
    },
    {
      "title": "Tranças infantis",
      "items": [
        {
          "name": "Puxinho com postiço",
          "price": "8.000 Kz"
        },
        {
          "name": "Carrossel",
          "price": "5.000 Kz"
        },
        {
          "name": "Puxinho para crianças (cabelo natural)",
          "price": "4.000 Kz"
        },
        {
          "name": "Boby curto com bolinhas e punho",
          "price": "4.000 Kz"
        },
        {
          "name": "Boby comprido com bolinhas e punho",
          "price": "6.000 Kz"
        }
      ]
    }
  ],
  "barbearia": [
    {
      "title": "Serviços da barbearia",
      "items": [
        {
          "name": "Careca",
          "price": "2.500 Kz"
        },
        {
          "name": "Obama",
          "price": "2.700 Kz"
        },
        {
          "name": "Francesa",
          "price": "2.750 Kz"
        },
        {
          "name": "Cabelo liso",
          "price": "2.750 Kz"
        },
        {
          "name": "Pank",
          "price": "2.750 Kz"
        },
        {
          "name": "Freestyle",
          "price": "2.000 Kz"
        },
        {
          "name": "Laminagem",
          "price": "750 Kz"
        },
        {
          "name": "Corte de cabelo escovinha",
          "price": "750 Kz"
        },
        {
          "name": "Corte de barba normal",
          "price": "750 Kz"
        },
        {
          "name": "Barba desenhada europeia",
          "price": "3.000 Kz"
        },
        {
          "name": "Barba desenhada afro",
          "price": "3.000 Kz"
        },
        {
          "name": "Corte de cabelo ESPLENDOR",
          "price": "5.000 Kz"
        },
        {
          "name": "Texturização em corte afro",
          "price": "2.000 Kz"
        },
        {
          "name": "Texturização em corte francês",
          "price": "1.250 Kz"
        },
        {
          "name": "Corte infantil",
          "price": "1.250 Kz"
        },
        {
          "name": "Corte de barba com depilador",
          "price": "2.500 Kz"
        }
      ]
    }
  ],
  "manicure": [
    {
      "title": "Aplicação de unhas com gelinho",
      "items": [
        {
          "name": "Gelinhos para homens",
          "price": "2.500 Kz"
        },
        {
          "name": "Unhas natural ESPLENDOR",
          "price": "3.000 Kz"
        },
        {
          "name": "Manutenção de gelinho",
          "price": "2.000 Kz"
        }
      ]
    },
    {
      "title": "Aplicação de gel",
      "items": [
        {
          "name": "Gel simples",
          "price": "4.500 Kz"
        },
        {
          "name": "Gel na unha natural",
          "price": "3.000 Kz"
        },
        {
          "name": "Gel para homens",
          "price": "3.500 Kz"
        },
        {
          "name": "Manutenção de gel",
          "price": "2.500 Kz"
        }
      ]
    },
    {
      "title": "Aplicação de poligel",
      "items": [
        {
          "name": "Poligel simples",
          "price": "7.000 Kz"
        },
        {
          "name": "Poligel ESPLENDOR",
          "price": "8.000 Kz"
        },
        {
          "name": "Poligel no pé",
          "price": "3.000 Kz"
        },
        {
          "name": "Aplicação de porcelana",
          "price": "7.500 Kz"
        },
        {
          "name": "Molde F1",
          "price": "8.000 Kz"
        },
        {
          "name": "Molde F2",
          "price": "7.000 Kz"
        }
      ]
    },
    {
      "title": "Pedicure",
      "items": [
        {
          "name": "Pintura dos pés simples",
          "price": "2.000 Kz"
        },
        {
          "name": "Spa dos pés",
          "price": "7.000 Kz"
        }
      ]
    },
    {
      "title": "Aplicação de cílios",
      "items": [
        {
          "name": "Cílios fio por fio",
          "price": "2.000 Kz"
        },
        {
          "name": "Cílios bainha",
          "price": "1.500 Kz"
        }
      ]
    }
  ],
  "spa": [
    {
      "title": "Massagens & faciais",
      "items": [
        {
          "name": "Limpeza facial simples",
          "price": "7.000 Kz"
        },
        {
          "name": "Limpeza facial profunda",
          "price": "15.000 Kz"
        },
        {
          "name": "Massagem modeladora",
          "price": "10.000 Kz"
        },
        {
          "name": "Massagem relaxante",
          "price": "12.000 Kz"
        },
        {
          "name": "Massagem modeladora com madeiroterapia",
          "price": "13.000 Kz"
        },
        {
          "name": "Massagem desportiva",
          "price": "15.000 Kz"
        },
        {
          "name": "Massagem com pedras quentes",
          "price": "15.000 Kz"
        },
        {
          "name": "Massagem de lipo cavitação",
          "price": "20.000 Kz"
        },
        {
          "name": "Banho de sais",
          "price": "50.000 Kz"
        },
        {
          "name": "Banho terapêutico",
          "price": "50.000 Kz"
        },
        {
          "name": "Pacote de massagem modeladora",
          "price": "50.000 Kz"
        },
        {
          "name": "Bumbuterapia",
          "price": "15.000 Kz"
        }
      ]
    },
    {
      "title": "Tratamento de acne",
      "items": [
        {
          "name": "Sessão",
          "price": "10.000 Kz"
        },
        {
          "name": "Pacote",
          "price": "50.000 Kz"
        }
      ]
    },
    {
      "title": "Depilação com cera",
      "items": [
        {
          "name": "Axila",
          "price": "4.000 Kz"
        },
        {
          "name": "Virilha",
          "price": "8.000 Kz"
        },
        {
          "name": "Virilha completa",
          "price": "12.000 Kz"
        },
        {
          "name": "Buço",
          "price": "3.000 Kz"
        },
        {
          "name": "Braço",
          "price": "5.000 Kz"
        },
        {
          "name": "Perna",
          "price": "8.000 Kz"
        },
        {
          "name": "Perna completa",
          "price": "14.000 Kz"
        },
        {
          "name": "Peito",
          "price": "8.000 Kz"
        },
        {
          "name": "Barriga",
          "price": "8.000 Kz"
        },
        {
          "name": "Costas",
          "price": "8.000 Kz"
        },
        {
          "name": "Rosto completo",
          "price": "7.000 Kz"
        },
        {
          "name": "Orelha",
          "price": "3.000 Kz"
        }
      ]
    },
    {
      "title": "Pacote Adeus Olheiras",
      "items": [
        {
          "name": "Pacote Adeus Olheiras",
          "price": "25.000 Kz",
          "detail": "Limpeza facial, aplicação de argila, aplicação de pepino, óculos LED e clareamento da região dos olhos"
        }
      ]
    }
  ],
  "maquilhagem": [
    {
      "title": "Lavagem & tratamento",
      "items": [
        {
          "name": "Lavagem de cabelo",
          "price": "2.000 Kz"
        },
        {
          "name": "Peruca cacheada comprida",
          "price": "4.000 Kz"
        },
        {
          "name": "Com hidratação",
          "price": "6.000 Kz"
        },
        {
          "name": "Tratamento capilar",
          "price": "10.000 Kz"
        }
      ]
    },
    {
      "title": "Serviços de maquilhagem",
      "items": [
        {
          "name": "Maquilhagem simples",
          "price": "10.000 Kz"
        },
        {
          "name": "Maquilhagem de festas",
          "price": "15.000 Kz"
        },
        {
          "name": "Maquilhagem de noiva",
          "price": "25.000 Kz"
        }
      ]
    }
  ],
  "pacotes": [
    {
      "title": "Pacotes Meu Dia",
      "items": [
        {
          "name": "Meu Dia para Elas",
          "price": "38.000 Kz",
          "detail": "Manicure e pedicure completa, massagem relaxante e limpeza profunda"
        },
        {
          "name": "Meu Dia para Eles",
          "price": "37.000 Kz",
          "detail": "Corte de cabelo, pedicure e manicure completa, massagem relaxante e limpeza profunda"
        }
      ]
    }
  ],
  "noivas": [
    {
      "title": "Pacote de investimento para noivas",
      "items": [
        {
          "name": "Penteado na aplicação",
          "price": "15.000 Kz"
        },
        {
          "name": "Penteado no cabelo natural para noiva",
          "price": "15.000 Kz"
        },
        {
          "name": "Pacote Dona de Mim",
          "price": "28.000 Kz",
          "detail": "Depilação da virilha completa, das pernas e das axilas"
        }
      ]
    },
    {
      "title": "Pacote Glamour para Damas",
      "items": [
        {
          "name": "Pacote para damas",
          "price": "80.000 Kz",
          "detail": "5 damas, 1 penteado e 1 maquilhagem"
        }
      ]
    },
    {
      "title": "Menu Brindal",
      "items": [
        {
          "name": "Pacote para noiva de pedido",
          "price": "33.000 Kz",
          "detail": "1 penteado, 1 maquilhagem e pintura nas mãos e nos pés"
        },
        {
          "name": "Pacote Brindal Esplendor de pedido",
          "price": "56.000 Kz",
          "detail": "1 penteado, 1 maquilhagem, limpeza facial, spa dos pés e pintura nas mãos e nos pés"
        }
      ]
    },
    {
      "title": "Menu Brindal Premium",
      "items": [
        {
          "name": "Pacote para noivas",
          "price": "125.000 Kz",
          "detail": "2 maquilhagens, 2 penteados e pintura nos pés e nas mãos"
        },
        {
          "name": "Pacote para noivo",
          "price": "90.000 Kz",
          "detail": "Corte de cabelo, spa dos pés, massagem relaxante, banho de sais, manicure e limpeza de rosto simples"
        },
        {
          "name": "Pacote Esplendor Noiva",
          "price": "165.000 Kz",
          "detail": "Limpeza facial normal, massagem relaxante, depilação das axilas, 2 maquilhagens, 2 penteados, pintura das mãos e dos pés, spa dos pés e banho de sais"
        },
        {
          "name": "Pacote Noiva e Madrinha",
          "price": "220.000 Kz",
          "detail": "2 maquilhagens, 2 penteados, pintura dos pés e das mãos e banho terapêutico"
        }
      ]
    }
  ]
};
