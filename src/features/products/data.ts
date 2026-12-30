export type StoreProduct = {
  id: string;
  name: string;
  category: string;
  description: string;
  priceAoa: number;
  previousPriceAoa?: number;
  badge?: string;
  visual: string;
};

export const demoProducts: StoreProduct[] = [
  {
    id: "audio-pro",
    name: "Auriculares Studio Pro",
    category: "Áudio",
    description: "Som imersivo para música, chamadas e concentração.",
    priceAoa: 48900,
    previousPriceAoa: 59900,
    badge: "MAIS VENDIDO",
    visual: "from-blue-500/30 via-indigo-500/15 to-slate-950",
  },
  {
    id: "watch-active",
    name: "Smartwatch Active",
    category: "Tecnologia",
    description: "O teu dia, actividade e notificações num só lugar.",
    priceAoa: 72500,
    badge: "NOVO",
    visual: "from-cyan-400/25 via-blue-500/15 to-slate-950",
  },
  {
    id: "backpack-urban",
    name: "Mochila Urban",
    category: "Acessórios",
    description: "Design funcional para trabalho, estudo e viagens.",
    priceAoa: 31500,
    visual: "from-violet-500/25 via-blue-500/10 to-slate-950",
  },
  {
    id: "speaker-mini",
    name: "Coluna Bluetooth Mini",
    category: "Áudio",
    description: "Som portátil para acompanhar todos os momentos.",
    priceAoa: 26900,
    previousPriceAoa: 32900,
    visual: "from-sky-400/25 via-indigo-500/10 to-slate-950",
  },
];
