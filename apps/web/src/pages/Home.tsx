import { useQuery } from "react-query";
import { api } from "../lib/api";
import { Link } from "react-router-dom";
import { Product, ContentType } from "../types";
import { ArrowRight, ArrowUpRight, Leaf, Scissors, Truck } from "lucide-react";
import { ProductCard, ProductCardSkeleton } from "../components/ProductCard";
import { Magnetic, Marquee, Reveal } from "../components/motion";
import Hero from "../components/Hero";
import { useElementProgress } from "../hooks/useMotion";
import { DEMO_PRODUCTS, IMAGES } from "../lib/demo";

export { ProductCard } from "../components/ProductCard";

const CATEGORIES = [
  { label: "Women", note: "Fluid silhouettes", image: IMAGES.women, span: "md:col-span-7 md:row-span-2" },
  { label: "Men", note: "Quiet tailoring", image: IMAGES.men, span: "md:col-span-5" },
  { label: "Essentials", note: "Everyday rituals", image: IMAGES.accessories, span: "md:col-span-5" },
];

function Categories() {
  return (
    <section className="container-luxury py-24 md:py-32">
      <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <Reveal>
          <p className="eyebrow mb-4">Curated Edits</p>
          <h2 className="serif max-w-xl text-4xl leading-tight md:text-6xl">
            Dressed for the <em className="whitespace-nowrap text-taupe">in-between</em> moments.
          </h2>
        </Reveal>
        <Reveal delay={150}>
          <p className="max-w-sm text-taupe">
            Each piece is cut in small runs from natural fibres — designed to soften, crease and live with you.
          </p>
        </Reveal>
      </div>
      <div className="grid auto-rows-[320px] gap-5 md:auto-rows-[340px] md:grid-cols-12">
        {CATEGORIES.map((c, i) => (
          <Link key={c.label} to="/shop" data-cursor="Explore" className={`group relative overflow-hidden rounded-3xl bg-beige ${c.span}`}>
            <Reveal clip delay={i * 150} className="absolute inset-0">
              <img
                src={c.image}
                alt={c.label}
                loading="lazy"
                className="h-full w-full scale-105 object-cover transition-transform duration-[1600ms] ease-luxe group-hover:scale-[1.15]"
              />
            </Reveal>
            <div className="absolute inset-0 bg-gradient-to-t from-obsidian/70 via-transparent to-transparent" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-6 text-ivory md:p-8">
              <div>
                <p className="eyebrow mb-2 text-ivory/70">{c.note}</p>
                <h3 className="serif text-4xl md:text-5xl">{c.label}</h3>
              </div>
              <span className="flex h-12 w-12 items-center justify-center rounded-full border border-ivory/40 transition-all duration-500 ease-luxe group-hover:rotate-45 group-hover:border-ivory group-hover:bg-ivory group-hover:text-obsidian">
                <ArrowUpRight className="h-5 w-5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

const MANIFESTO =
  "We believe elegance is never loud. It lives in refinement — in honest fabrics, careful hands and pieces chosen slowly, worn for a lifetime.";

/** Words light up one by one as the section scrolls past. */
function Manifesto() {
  const [ref, progress] = useElementProgress<HTMLElement>();
  const words = MANIFESTO.split(" ");
  // Map 15%–60% of the scroll-through to the full sentence
  const lit = Math.max(0, Math.min(1, (progress - 0.15) / 0.45)) * words.length;

  return (
    <section ref={ref} className="relative overflow-hidden bg-beige py-28 md:py-40">
      <div className="container-luxury grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <p className="eyebrow sticky top-32">( Our Philosophy )</p>
        </div>
        <p className="serif text-3xl leading-[1.25] md:text-5xl lg:col-span-9 lg:text-6xl">
          {words.map((w, i) => (
            <span
              key={i}
              className="transition-colors duration-300"
              style={{ color: i < lit ? "#36454F" : "rgba(139,125,123,0.25)" }}
            >
              {w === "refinement" ? <em className="text-gold">{w}</em> : w}{" "}
            </span>
          ))}
        </p>
      </div>
      <div className="container-luxury mt-20 grid gap-10 sm:grid-cols-3">
        {[
          { icon: Leaf, title: "Natural fibres", body: "Linen, silk, wool and organic cotton — traceable from field to finish." },
          { icon: Scissors, title: "Small-batch atelier", body: "Cut and sewn in limited runs by artisans paid fairly for their craft." },
          { icon: Truck, title: "Considered delivery", body: "Plastic-free packaging, carbon-neutral shipping and 14-day returns." },
        ].map((f, i) => (
          <Reveal key={f.title} delay={i * 120} className="border-t border-taupe/25 pt-6">
            <f.icon className="mb-5 h-6 w-6 text-gold" strokeWidth={1.25} />
            <h3 className="serif mb-2 text-xl">{f.title}</h3>
            <p className="text-sm leading-relaxed text-taupe">{f.body}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/** Pinned section: vertical scroll drives a horizontal filmstrip of looks. */
function Lookbook() {
  const [ref, progress] = useElementProgress<HTMLElement>("track");
  const looks = IMAGES.lookbook;

  return (
    <section ref={ref} className="relative h-[300vh] bg-obsidian text-ivory">
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden">
        <div className="container-luxury mb-10 flex items-end justify-between">
          <div>
            <p className="eyebrow mb-3 text-gold">The Lookbook</p>
            <h2 className="serif text-4xl md:text-6xl">
              Notes from <em className="text-ivory/60">the coast</em>
            </h2>
          </div>
          <p className="serif hidden text-6xl tabular-nums text-ivory/20 md:block">
            {String(Math.min(looks.length, Math.floor(progress * looks.length) + 1)).padStart(2, "0")}
            <span className="text-2xl"> / {String(looks.length).padStart(2, "0")}</span>
          </p>
        </div>
        <div
          className="flex w-max gap-6 pl-4 pr-8 will-change-transform sm:pl-6 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))]"
          style={{ transform: `translate3d(calc(${-progress} * (100% - 100vw + 4rem)), 0, 0)` }}
        >
          {looks.map((src, i) => (
            <figure
              key={src}
              className="group relative h-[58vh] shrink-0 overflow-hidden rounded-3xl"
              style={{ width: i % 2 ? "min(34vh, 70vw)" : "min(46vh, 80vw)", marginTop: i % 2 ? "6vh" : 0 }}
            >
              <img
                src={src}
                alt={`Look ${i + 1}`}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-[1600ms] ease-luxe group-hover:scale-110"
                style={{ objectPosition: `${50 + (progress - 0.5) * 30}% center` }}
              />
              <figcaption className="absolute bottom-4 left-4 eyebrow text-ivory/80">Look {String(i + 1).padStart(2, "0")}</figcaption>
            </figure>
          ))}
          <Link
            to="/shop"
            data-cursor="Shop"
            className="group flex h-[58vh] w-[min(40vh,75vw)] shrink-0 flex-col items-center justify-center rounded-3xl border border-ivory/15 transition-colors duration-500 hover:bg-ivory hover:text-obsidian"
          >
            <span className="serif text-4xl">Shop the</span>
            <em className="serif text-4xl text-gold">full story</em>
            <ArrowRight className="mt-6 h-6 w-6 transition-transform duration-500 group-hover:translate-x-2" />
          </Link>
        </div>
        <div className="container-luxury mt-10">
          <div className="h-px w-full bg-ivory/10">
            <div className="h-full origin-left bg-gold" style={{ transform: `scaleX(${progress})` }} />
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const { data: contentData } = useQuery({
    queryKey: ["content"],
    queryFn: async () => {
      const res = await api.get("/content");
      return res.data.data;
    },
    retry: false,
  });

  const { data: productsData, isLoading: productsLoading, isError } = useQuery({
    queryKey: ["products", { isFeatured: true, limit: 8 }],
    queryFn: async () => {
      const res = await api.get("/products", { params: { isFeatured: "true", limit: "8" } });
      // Treat an unexpected response shape (e.g. another app on the port) as an error so the demo fallback kicks in
      if (!Array.isArray(res.data?.data)) throw new Error("Unexpected products response");
      return res.data.data as Product[];
    },
    retry: false,
  });

  const content = contentData ?? [];
  const hero = content.find((c: any) => c.type === ContentType.HERO);
  const banners = content.filter((c: any) => c.type === ContentType.BANNER);
  const products: Product[] = productsData?.length ? productsData : isError || productsData ? DEMO_PRODUCTS : [];

  return (
    <>
      <Hero content={hero} />

      <div className="border-y border-taupe/15 bg-ivory py-6">
        <Marquee
          className="serif text-2xl italic text-charcoal md:text-4xl"
          items={["Linen", "Silk", "Cashmere", "Organic Cotton", "Made to last", "Small batch", "Free returns"]}
        />
      </div>

      <Categories />

      <section className="container-luxury pb-24 md:pb-32">
        <div className="mb-12 flex items-end justify-between">
          <Reveal>
            <p className="eyebrow mb-4">Just Landed</p>
            <h2 className="serif text-4xl md:text-6xl">New Arrivals</h2>
          </Reveal>
          <Link to="/shop" className="link-underline mb-2 text-[11px] font-medium uppercase tracking-[0.25em] text-charcoal">
            View all
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">
          {productsLoading
            ? Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)
            : products.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
        </div>
      </section>

      <Manifesto />

      <Lookbook />

      {banners.map((b: any, i: number) => (
        <section key={b.id} className="container-luxury pt-24">
          <Reveal className={`flex flex-col items-center gap-10 overflow-hidden rounded-3xl bg-beige p-8 md:flex-row md:p-14 ${i % 2 ? "md:flex-row-reverse" : ""}`}>
            <div className="flex-1 text-center md:text-left">
              <p className="eyebrow mb-4">Featured</p>
              <h3 className="serif mb-4 text-3xl md:text-5xl">{b.title}</h3>
              <p className="mb-8 text-taupe">{b.subtitle}</p>
              <Link to={b.content?.link || "/shop"} className="btn-outline">
                Shop now
              </Link>
            </div>
            <div className="h-64 w-full overflow-hidden rounded-2xl md:w-2/5">
              <img src={b.content?.imageUrl || IMAGES.lookbook[i % IMAGES.lookbook.length]} alt="" className="h-full w-full object-cover" />
            </div>
          </Reveal>
        </section>
      ))}

      <section className="container-luxury pt-24 text-center md:pt-32">
        <Reveal>
          <p className="eyebrow mb-6">Private Appointments</p>
          <h2 className="serif mx-auto max-w-4xl text-5xl leading-[1.05] md:text-8xl">
            Find your <em className="text-outline text-charcoal">signature</em> piece.
          </h2>
          <div className="mt-12 flex justify-center">
            <Magnetic>
              <Link to="/shop" className="btn-luxury px-10 py-5">
                Enter the Shop <ArrowRight className="ml-3 h-4 w-4" />
              </Link>
            </Magnetic>
          </div>
        </Reveal>
      </section>
    </>
  );
}
