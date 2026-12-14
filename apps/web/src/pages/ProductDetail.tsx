import { useParams, Link } from "react-router-dom";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "react-query";
import { api } from "../lib/api";
import { toast } from "sonner";
import { ArrowLeft, Check, ChevronDown, Minus, Plus, ShoppingBag } from "lucide-react";
import { Product } from "../types";
import { formatPrice } from "../components/ProductCard";
import { Reveal, SplitText } from "../components/motion";
import { findDemoProduct } from "../lib/demo";

function Accordion({ title, children, defaultOpen = false }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-taupe/20">
      <button onClick={() => setOpen(!open)} className="flex w-full items-center justify-between py-5 text-left">
        <span className="text-[11px] font-medium uppercase tracking-[0.25em]">{title}</span>
        <ChevronDown className={`h-4 w-4 transition-transform duration-500 ease-luxe ${open ? "rotate-180" : ""}`} />
      </button>
      <div className={`grid transition-[grid-template-rows] duration-500 ease-luxe ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
        <div className="min-h-0 overflow-hidden">
          <div className="pb-6 text-sm leading-relaxed text-taupe">{children}</div>
        </div>
      </div>
    </div>
  );
}

export default function ProductDetail() {
  const { slug } = useParams();
  const queryClient = useQueryClient();
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const [added, setAdded] = useState(false);

  const { data: product, isLoading } = useQuery({
    queryKey: ["product", slug],
    queryFn: async () => {
      try {
        const res = await api.get(`/products/${slug}`);
        if (!res.data?.data) throw new Error("Unexpected product response");
        return res.data.data as Product;
      } catch (err) {
        // Offline/preview fallback to the showcase catalog
        const demo = findDemoProduct(slug);
        if (demo) return demo;
        throw err;
      }
    },
    enabled: !!slug,
    retry: false,
  });

  const addMutation = useMutation(
    async (body: { variantId: string; quantity: number }) => {
      const res = await api.post("/cart/items", body);
      return res.data;
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["cart"] });
        toast.success("Added to your bag");
        setAdded(true);
        setTimeout(() => setAdded(false), 2200);
      },
      onError: () => {
        toast.error("Could not add to bag. Please try again.");
      },
    }
  );

  if (isLoading) {
    return (
      <div className="container-luxury grid gap-12 py-12 lg:grid-cols-2">
        <div className="skeleton aspect-[4/5] w-full rounded-3xl" />
        <div className="space-y-4 pt-10">
          <div className="skeleton h-3 w-24" />
          <div className="skeleton h-12 w-3/4" />
          <div className="skeleton h-5 w-1/4" />
          <div className="skeleton mt-10 h-24 w-full" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container-luxury py-32 text-center">
        <p className="serif mb-4 text-5xl">Piece not found</p>
        <p className="mb-10 text-taupe">It may have sold out or moved to a new collection.</p>
        <Link to="/shop" className="btn-luxury">Back to the shop</Link>
      </div>
    );
  }

  const images = [...product.images].sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary) || a.sortOrder - b.sortOrder);
  const current = images[activeImage] ?? images[0];
  const variant = product.variants.find((v) => v.id === selectedVariantId) || product.variants[0];
  const selectedVariantIdResolved = selectedVariantId || product.variants[0]?.id || null;
  const price = variant?.price ?? product.basePrice;
  const onSale = !!product.compareAtPrice && parseFloat(product.compareAtPrice) > parseFloat(price);
  const sizes = [...new Set(product.variants.map((v) => v.size?.name).filter(Boolean))] as string[];
  const colors = [...new Map(product.variants.filter((v) => v.color).map((v) => [v.color!.name, v.color!])).values()];

  const onZoomMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  };

  return (
    <div className="container-luxury py-10 md:py-14">
      <nav className="mb-8 flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-taupe">
        <Link to="/shop" className="group flex items-center gap-2 hover:text-charcoal">
          <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-500 group-hover:-translate-x-1" /> Shop
        </Link>
        {product.category?.name && <span>/ {product.category.name}</span>}
      </nav>

      <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
        {/* Gallery */}
        <div className="flex flex-col-reverse gap-4 md:flex-row lg:col-span-7">
          <div className="flex gap-3 md:flex-col">
            {images.slice(0, 5).map((img, i) => (
              <button
                key={img.id}
                onClick={() => setActiveImage(i)}
                className={`h-24 w-20 overflow-hidden rounded-xl transition-all duration-500 ease-luxe ${
                  i === activeImage ? "ring-1 ring-charcoal ring-offset-2 ring-offset-ivory" : "opacity-50 hover:opacity-100"
                }`}
              >
                <img src={img.url} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
          <div
            className="reveal-clip relative aspect-[4/5] flex-1 overflow-hidden rounded-3xl bg-beige"
            data-cursor="Zoom"
            onMouseMove={onZoomMove}
            onMouseLeave={() => setZoom(null)}
          >
            {current && (
              <img
                key={current.id}
                src={current.url}
                alt={current.alt || product.name}
                className="h-full w-full animate-fade-in object-cover transition-transform duration-300 ease-out"
                style={zoom ? { transform: "scale(1.8)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
              />
            )}
            {onSale && (
              <span className="absolute left-4 top-4 rounded-full bg-crimson px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-ivory">Sale</span>
            )}
          </div>
        </div>

        {/* Info */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <p className="eyebrow mb-4 animate-slide-up">{product.brand?.name ?? "Refined Elegance"} · {product.category?.name}</p>
            <h1 className="serif mb-5 text-4xl leading-[1.05] md:text-6xl">
              <SplitText text={product.name} stagger={25} delay={100} />
            </h1>
            <div className="mb-6 flex items-baseline gap-3 animate-slide-up" style={{ animationDelay: "300ms" }}>
              <span className="text-2xl">{formatPrice(price)}</span>
              {onSale && <span className="text-taupe line-through">{formatPrice(product.compareAtPrice!)}</span>}
            </div>
            <p className="mb-10 leading-relaxed text-taupe animate-slide-up" style={{ animationDelay: "400ms" }}>
              {product.shortDescription || product.description}
            </p>

            <div className="space-y-8 animate-slide-up" style={{ animationDelay: "500ms" }}>
              {colors.length > 0 && (
                <div>
                  <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.25em]">
                    Colour <span className="ml-2 normal-case tracking-normal text-taupe">{variant?.color?.name}</span>
                  </p>
                  <div className="flex gap-3">
                    {colors.map((color) => (
                      <button
                        key={color.name}
                        aria-label={color.name}
                        onClick={() =>
                          setSelectedVariantId(
                            product.variants.find((v) => v.color?.name === color.name && v.size?.name === variant?.size?.name)?.id ||
                              product.variants.find((v) => v.color?.name === color.name)?.id ||
                              null
                          )
                        }
                        className={`h-9 w-9 rounded-full border border-taupe/30 transition-all duration-500 ease-luxe hover:scale-110 ${
                          variant?.color?.name === color.name ? "ring-1 ring-charcoal ring-offset-[3px] ring-offset-ivory" : ""
                        }`}
                        style={{ backgroundColor: color.code }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {sizes.length > 0 && (
                <div>
                  <div className="mb-3 flex justify-between">
                    <p className="text-[11px] font-medium uppercase tracking-[0.25em]">Size</p>
                    <button className="link-underline text-xs text-taupe">Size guide</button>
                  </div>
                  <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
                    {sizes.map((size) => {
                      const match =
                        product.variants.find((v) => v.size?.name === size && v.color?.name === variant?.color?.name) ||
                        product.variants.find((v) => v.size?.name === size);
                      const active = variant?.size?.name === size;
                      return (
                        <button
                          key={size}
                          onClick={() => setSelectedVariantId(match?.id || null)}
                          className={`rounded-full border py-3 text-sm transition-all duration-500 ease-luxe ${
                            active ? "border-charcoal bg-charcoal text-ivory" : "border-taupe/25 hover:border-charcoal"
                          }`}
                        >
                          {size}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex gap-3">
                <div className="flex items-center rounded-full border border-taupe/25">
                  <button onClick={() => setQuantity((n) => Math.max(1, n - 1))} aria-label="Decrease" className="p-4 hover:text-taupe">
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-6 text-center tabular-nums">{quantity}</span>
                  <button onClick={() => setQuantity((n) => n + 1)} aria-label="Increase" className="p-4 hover:text-taupe">
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
                <button
                  onClick={() => addMutation.mutate({ variantId: selectedVariantIdResolved!, quantity })}
                  disabled={!selectedVariantIdResolved || addMutation.isLoading}
                  className="btn-luxury flex-1 py-4"
                >
                  {added ? (
                    <span className="flex items-center gap-2 animate-fade-in"><Check className="h-4 w-4" /> Added</span>
                  ) : addMutation.isLoading ? (
                    "Adding…"
                  ) : (
                    <span className="flex items-center gap-2"><ShoppingBag className="h-4 w-4" /> Add to bag</span>
                  )}
                </button>
              </div>
              {variant?.sku && <p className="text-xs text-taupe/70">SKU {variant.sku}</p>}
            </div>

            <Reveal className="mt-10 border-t border-taupe/20">
              <Accordion title="Details" defaultOpen>
                {product.description}
              </Accordion>
              <Accordion title="Size & Fit">Relaxed fit. Model is 178cm and wears size M.</Accordion>
              <Accordion title="Shipping & Returns">Free returns within 14 days. Domestic delivery 2–3 days, international 5–8 days.</Accordion>
            </Reveal>
          </div>
        </div>
      </div>
    </div>
  );
}
