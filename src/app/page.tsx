import Link from "next/link";
import { ArrowRight, ArrowUpRight, Headphones, ShieldCheck, Sparkles, Truck } from "lucide-react";
import { getStoreProducts } from "@/features/products/queries";
import { formatAoa } from "@/lib/format";
import { CartLink } from "@/features/cart/cart-link";

const highlights = [
  { icon: Truck, title: "Entrega conveniente", detail: "Recebe as tuas compras sem complicações." },
  { icon: ShieldCheck, title: "Compra com confiança", detail: "Uma experiência pensada para te dar tranquilidade." },
  { icon: Headphones, title: "Estamos aqui", detail: "Apoio ao cliente sempre que precisares." },
];

export default async function HomePage() {
  const demoProducts = await getStoreProducts();
  return (
    <main className="mx-auto min-h-screen max-w-[1440px] px-5 pb-10 sm:px-8 lg:px-12">
      <header className="flex h-20 items-center justify-between">
        <a href="/" className="flex items-center gap-2.5" aria-label="K-Commerce início">
          <span className="grid size-9 place-items-center rounded-xl bg-blue-500 text-sm font-black shadow-[0_0_28px_rgba(57,120,255,.45)]">K</span>
          <span className="text-lg font-semibold tracking-tight">K<span className="text-blue-400">-</span>Commerce</span>
        </a>
        <nav className="hidden items-center gap-8 text-sm text-slate-400 md:flex">
          <a className="transition hover:text-white" href="/products">Produtos</a>
          <a className="transition hover:text-white" href="#vantagens">Vantagens</a>
          <a className="transition hover:text-white" href="#sobre">Sobre nós</a>
        </nav>
        <a href="/products" className="rounded-full border border-blue-400/30 bg-blue-500/10 px-4 py-2.5 text-sm font-medium text-blue-200 transition hover:bg-blue-500/20">
          Explorar loja <ArrowUpRight className="ml-1 inline size-4" />
        </a>
      </header>

      <section className="relative grid min-h-[590px] items-center gap-12 py-16 lg:grid-cols-[1.05fr_.95fr] lg:py-20">
        <div className="relative z-10 max-w-2xl">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-400/[0.07] px-3.5 py-2 text-xs font-medium tracking-wide text-blue-200">
            <Sparkles className="size-3.5" /> UMA NOVA EXPERIÊNCIA DE COMPRA
          </div>
          <h1 className="text-5xl leading-[1.04] font-semibold tracking-[-.055em] sm:text-6xl lg:text-7xl">
            Descobre algo <span className="bg-gradient-to-r from-blue-300 via-blue-500 to-cyan-300 bg-clip-text text-transparent">extraordinário.</span>
          </h1>
          <p className="mt-7 max-w-lg text-base leading-7 text-slate-400 sm:text-lg">
            Os produtos que procuras, numa experiência simples, moderna e feita para acompanhar o teu ritmo.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <a href="/products" className="rounded-full bg-blue-600 px-6 py-3.5 text-sm font-semibold shadow-[0_8px_35px_rgba(37,99,235,.35)] transition hover:-translate-y-0.5 hover:bg-blue-500">
              Explorar produtos <ArrowRight className="ml-2 inline size-4" />
            </a>
            <a href="#sobre" className="rounded-full border border-white/10 px-6 py-3.5 text-sm font-medium text-slate-300 transition hover:border-white/25 hover:text-white">
              Conhecer a loja
            </a>
          </div>
          <p className="mt-14 text-xs tracking-wide text-slate-500">UMA LOJA DIGITAL. MUITAS POSSIBILIDADES.</p>
        </div>

        <div className="relative mx-auto w-full max-w-[540px]">
          <div className="absolute -inset-8 rounded-full bg-blue-600/15 blur-[90px]" />
          <div className="glass relative overflow-hidden rounded-[2rem] p-5 sm:p-7">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium tracking-[.18em] text-slate-400">K / SELECÇÃO</span>
              <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-[10px] font-semibold tracking-wider text-emerald-300">CURADORIA K</span>
            </div>
            <div className="relative my-6 grid aspect-[1.18] place-items-center overflow-hidden rounded-2xl border border-white/[0.07] bg-[radial-gradient(ellipse_at_50%_45%,rgba(51,112,255,.28),transparent_55%),linear-gradient(145deg,#111a2c,#0b1020)]">
              <div className="absolute size-56 rounded-full border border-blue-300/10 shadow-[0_0_90px_rgba(44,105,255,.2)] sm:size-64" />
              <div className="absolute size-40 rounded-full border border-blue-300/15 sm:size-48" />
              <div className="relative grid size-32 rotate-[-12deg] place-items-center rounded-[2rem] border border-white/20 bg-gradient-to-br from-white/20 to-blue-500/10 shadow-[0_25px_80px_rgba(0,0,0,.5)] backdrop-blur-xl sm:size-40">
                <span className="text-7xl font-black tracking-[-.1em] text-white/90 sm:text-8xl">K</span>
              </div>
              <span className="absolute bottom-5 left-5 text-[10px] tracking-[.22em] text-blue-200/60">DESIGN / TECHNOLOGY / LIFESTYLE</span>
            </div>
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-lg font-semibold">O teu próximo favorito.</p>
                <p className="mt-1 text-sm text-slate-500">Uma selecção à tua espera.</p>
              </div>
              <span className="grid size-11 shrink-0 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-blue-300"><ArrowUpRight className="size-5" /></span>
            </div>
          </div>
          <div className="glass absolute -right-3 top-16 rounded-2xl px-4 py-3 sm:-right-8">
            <p className="text-[10px] tracking-widest text-slate-500">MOEDA</p>
            <p className="mt-1 text-sm font-semibold text-blue-200">AOA · Kwanza</p>
          </div>
        </div>
      </section>

      <section id="catalogo" className="py-12">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[.22em] text-blue-300">ESCOLHAS K</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight">Produtos em destaque</h2>
            <p className="mt-2 text-sm text-slate-400">Uma primeira selecção para conheceres a loja.</p>
          </div>
          <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-slate-400">Preços em Kz (AOA)</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {demoProducts.map((product) => (
            <Link href={`/products/${product.slug}`} key={product.id} className="glass group overflow-hidden rounded-2xl transition hover:-translate-y-1 hover:border-blue-400/30">
              <div className={`relative grid aspect-[1.15] place-items-center overflow-hidden bg-gradient-to-br ${product.visual}`}>
                <div className="absolute size-36 rounded-full border border-white/10 transition duration-500 group-hover:scale-110" />
                <div className="relative grid size-24 place-items-center rounded-[1.7rem] border border-white/20 bg-white/[0.08] text-3xl font-bold text-white/80 shadow-2xl backdrop-blur-xl transition duration-500 group-hover:-translate-y-1">
                  {product.name.slice(0, 1)}
                </div>
                {product.badge && <span className="absolute left-3 top-3 rounded-full border border-blue-300/20 bg-slate-950/60 px-2.5 py-1 text-[9px] font-semibold tracking-wider text-blue-200">{product.badge}</span>}
              </div>
              <div className="p-4">
                <p className="text-[11px] font-medium uppercase tracking-wider text-blue-300/80">{product.category}</p>
                <h3 className="mt-2 font-semibold">{product.name}</h3>
                <p className="mt-1 min-h-10 text-xs leading-5 text-slate-400">{product.description}</p>
                <div className="mt-4 flex flex-wrap items-baseline gap-2">
                  <span className="text-lg font-semibold">{formatAoa(product.priceAoa)}</span>
                  {product.previousPriceAoa && <span className="text-xs text-slate-500 line-through">{formatAoa(product.previousPriceAoa)}</span>}
                </div>
              </div>
            </Link>
          ))}
        </div>
        <p className="mt-5 text-center text-xs text-slate-500">Produtos e preços ilustrativos. Ainda não estão disponíveis para compra.</p>
      </section>

      <section id="vantagens" className="grid gap-3 border-t border-white/[0.07] py-10 md:grid-cols-3">
        {highlights.map(({ icon: Icon, title, detail }) => (
          <article key={title} className="glass rounded-2xl p-5">
            <span className="mb-4 grid size-10 place-items-center rounded-xl border border-blue-400/20 bg-blue-500/10 text-blue-300"><Icon className="size-5" /></span>
            <h2 className="font-semibold">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">{detail}</p>
          </article>
        ))}
      </section>

      <section id="sobre" className="glass rounded-[2rem] p-7 text-center sm:p-12">
        <p className="text-xs font-semibold tracking-[.22em] text-blue-300">K-COMMERCE</p>
        <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">Uma nova forma de comprar.</h2>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-slate-400">Estamos a construir uma experiência de comércio online moderna, com foco na simplicidade, confiança e conveniência.</p>
      </section>

      <footer className="flex flex-col gap-3 py-9 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
        <span>© {new Date().getFullYear()} K-Commerce. Todos os direitos reservados.</span>
        <span>Feito para uma nova forma de comprar · AOA</span>
      </footer>
    </main>
  );
}
