export type StoreProduct = {
  id: string; slug: string; name: string; category: string; categorySlug: string;
  description: string; priceAoa: number; previousPriceAoa?: number; stock: number; imageUrl?: string | null;
  badge?: string; visual: string;
};

export const demoProducts: StoreProduct[] = [
  { id: "audio-pro", slug: "auriculares-studio-pro", name: "Auriculares Studio Pro", category: "Áudio", categorySlug: "audio", description: "Som imersivo para música, chamadas e concentração.", priceAoa: 48900, previousPriceAoa: 59900, stock: 12, badge: "MAIS VENDIDO", visual: "from-blue-500/30 via-indigo-500/15 to-slate-950" },
  { id: "watch-active", slug: "smartwatch-active", name: "Smartwatch Active", category: "Tecnologia", categorySlug: "tecnologia", description: "O teu dia, actividade e notificações num só lugar.", priceAoa: 72500, stock: 8, badge: "NOVO", visual: "from-cyan-400/25 via-blue-500/15 to-slate-950" },
  { id: "backpack-urban", slug: "mochila-urban", name: "Mochila Urban", category: "Acessórios", categorySlug: "acessorios", description: "Design funcional para trabalho, estudo e viagens.", priceAoa: 31500, stock: 20, visual: "from-violet-500/25 via-blue-500/10 to-slate-950" },
  { id: "speaker-mini", slug: "coluna-bluetooth-mini", name: "Coluna Bluetooth Mini", category: "Áudio", categorySlug: "audio", description: "Som portátil para acompanhar todos os momentos.", priceAoa: 26900, previousPriceAoa: 32900, stock: 15, visual: "from-sky-400/25 via-indigo-500/10 to-slate-950" },
];

export const productVisuals = [
  "from-blue-500/30 via-indigo-500/15 to-slate-950",
  "from-cyan-400/25 via-blue-500/15 to-slate-950",
  "from-violet-500/25 via-blue-500/10 to-slate-950",
  "from-sky-400/25 via-indigo-500/10 to-slate-950",
];
