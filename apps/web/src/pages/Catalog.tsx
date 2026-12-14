import { useEffect, useState } from "react";
import { useQuery } from "react-query";
import { useSearchParams } from "react-router-dom";
import { api } from "../lib/api";
import { Product } from "../types";
import { Search, X } from "lucide-react";
import { ProductCard, ProductCardSkeleton } from "../components/ProductCard";
import { Reveal, SplitText } from "../components/motion";
import { DEMO_PRODUCTS } from "../lib/demo";

export default function Catalog() {
  const [params, setParams] = useSearchParams();
  const urlQ = params.get("q") ?? "";
  const [q, setQ] = useState(urlQ);
  const [search, setSearch] = useState(urlQ);
  const [categoryId, setCategoryId] = useState<string | "">("");
  const [page, setPage] = useState(1);

  // Navbar search updates the URL; keep local state in sync
  useEffect(() => {
    setQ(urlQ);
    setSearch(urlQ);
    setPage(1);
  }, [urlQ]);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["products", { search, categoryId, page }],
    queryFn: async () => {
      const res = await api.get("/products", { params: { search: search || undefined, categoryId: categoryId || undefined, page: String(page), limit: "24" } });
      // Treat an unexpected response shape (e.g. another app on the port) as an error so the demo fallback kicks in
      if (!Array.isArray(res.data?.data)) throw new Error("Unexpected products response");
      return res.data as { data: Product[]; meta: any };
    },
    keepPreviousData: true,
    retry: false,
  });

  const { data: catsData } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const res = await api.get("/categories");
      return res.data.data;
    },
    retry: false,
  });

  // Offline/preview fallback: filter the showcase catalog client-side
  const demo = isError
    ? DEMO_PRODUCTS.filter(
        (p) =>
          (!search || p.name.toLowerCase().includes(search.toLowerCase())) &&
          (!categoryId || p.category?.id === categoryId)
      )
    : null;
  const products = demo ?? data?.data ?? [];
  const meta = demo ? { page: 1, totalPages: 1, total: demo.length } : data?.meta;
  const categories: { id: string; name: string }[] =
    catsData ?? (isError ? [...new Map(DEMO_PRODUCTS.map((p) => [p.category!.id, p.category!])).values()] : []);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setSearch(q);
    setParams(q ? { q } : {}, { replace: true });
  };

  const clear = () => {
    setQ("");
    setSearch("");
    setParams({}, { replace: true });
  };

  return (
    <div className="container-luxury pb-10 pt-14 md:pt-20">
      <header className="mb-14 grid gap-10 border-b border-taupe/15 pb-12 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <p className="eyebrow mb-5 animate-slide-up">The Collection · SS26</p>
          <h1 className="serif text-6xl leading-[0.95] md:text-8xl">
            <SplitText text={search ? `“${search}”` : "Shop All"} />
          </h1>
        </div>
        <form onSubmit={submit} className="relative animate-slide-up lg:col-span-5" style={{ animationDelay: "300ms" }}>
          <Search className="absolute left-1 top-3.5 h-4 w-4 text-taupe" strokeWidth={1.5} />
          <input className="input-luxury pl-8 pr-10 text-base" placeholder="Search the collection…" value={q} onChange={(e) => setQ(e.target.value)} />
          {q && (
            <button type="button" onClick={clear} aria-label="Clear search" className="absolute right-1 top-3 text-taupe hover:text-charcoal">
              <X className="h-4 w-4" />
            </button>
          )}
        </form>
      </header>

      <div className="mb-10 flex flex-wrap items-center justify-between gap-6">
        <div className="flex flex-wrap gap-2">
          {[{ id: "", name: "All" }, ...categories].map((c) => (
            <button
              key={c.id || "all"}
              onClick={() => {
                setCategoryId(c.id);
                setPage(1);
              }}
              className={`rounded-full border px-5 py-2 text-[11px] font-medium uppercase tracking-[0.2em] transition-all duration-500 ease-luxe ${
                categoryId === c.id ? "border-charcoal bg-charcoal text-ivory" : "border-taupe/25 text-charcoal hover:border-charcoal"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
        {!isLoading && (
          <p className="eyebrow">
            {meta?.total ?? products.length} pieces · Page {meta?.page ?? 1} of {meta?.totalPages ?? 1}
          </p>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)}
        </div>
      ) : products.length === 0 ? (
        <Reveal className="py-28 text-center">
          <p className="serif mb-3 text-4xl">Nothing found</p>
          <p className="mb-8 text-taupe">Try a different word, or explore the full collection.</p>
          <button onClick={clear} className="btn-outline">Clear search</button>
        </Reveal>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">
            {products.map((p: Product, i: number) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
          {(meta?.totalPages ?? 1) > 1 && (
            <div className="mt-16 flex items-center justify-center gap-4">
              <button className="btn-outline px-6 py-2" disabled={meta.page <= 1} onClick={() => setPage((prev) => prev - 1)}>
                Prev
              </button>
              <span className="serif text-lg tabular-nums">
                {meta.page} <span className="text-taupe">/ {meta.totalPages}</span>
              </span>
              <button className="btn-outline px-6 py-2" disabled={meta.page >= meta.totalPages} onClick={() => setPage((prev) => prev + 1)}>
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
