import { useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { Product } from "../types";
import { hasFinePointer } from "../hooks/useMotion";

export const formatPrice = (value: string | number) => `€${Number(value).toLocaleString()}`;

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const images = [...product.images].sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary) || a.sortOrder - b.sortOrder);
  const primary = images[0];
  const secondary = images[1];
  const onSale = !!product.compareAtPrice && parseFloat(product.compareAtPrice) > parseFloat(product.basePrice);

  // Subtle 3D tilt that follows the pointer
  const onMove = (e: React.MouseEvent) => {
    const el = ref.current;
    if (!el || !hasFinePointer()) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg)`;
    el.style.setProperty("--glare-x", `${(x + 0.5) * 100}%`);
    el.style.setProperty("--glare-y", `${(y + 0.5) * 100}%`);
  };
  const onLeave = () => {
    if (ref.current) ref.current.style.transform = "";
  };

  return (
    <article className="reveal group" style={{ "--delay": `${(index % 4) * 90}ms` } as React.CSSProperties}>
      <Link to={`/shop/${product.slug}`} data-cursor="View" className="block">
        <div
          ref={ref}
          onMouseMove={onMove}
          onMouseLeave={onLeave}
          className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-beige transition-transform duration-500 ease-luxe will-change-transform"
        >
          {primary && (
            <img
              src={primary.url}
              alt={primary.alt || product.name}
              loading="lazy"
              className={`absolute inset-0 h-full w-full object-cover transition-all duration-[1200ms] ease-luxe group-hover:scale-110 ${
                secondary ? "group-hover:opacity-0" : ""
              }`}
            />
          )}
          {secondary && (
            <img
              src={secondary.url}
              alt=""
              loading="lazy"
              className="absolute inset-0 h-full w-full scale-110 object-cover opacity-0 transition-all duration-[1200ms] ease-luxe group-hover:scale-100 group-hover:opacity-100"
            />
          )}
          {/* Glare */}
          <div
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            style={{ background: "radial-gradient(circle at var(--glare-x,50%) var(--glare-y,50%), rgba(255,255,255,0.25), transparent 55%)" }}
          />
          <div className="absolute left-3 top-3 flex gap-2">
            {onSale && (
              <span className="rounded-full bg-crimson px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-ivory">Sale</span>
            )}
            {product.isFeatured && !onSale && (
              <span className="rounded-full bg-ivory/90 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-charcoal backdrop-blur">
                New
              </span>
            )}
          </div>
          {/* Quick action bar */}
          <div className="absolute inset-x-3 bottom-3 translate-y-[130%] transition-transform duration-500 ease-luxe group-hover:translate-y-0">
            <div className="flex items-center justify-between rounded-full bg-ivory/90 px-5 py-3 text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal backdrop-blur">
              Discover <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:rotate-45" />
            </div>
          </div>
        </div>
        <div className="mt-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            {product.category?.name && <p className="eyebrow mb-1 text-[10px]">{product.category.name}</p>}
            <h3 className="serif truncate text-base text-charcoal transition-colors group-hover:text-taupe md:text-lg">{product.name}</h3>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-sm font-medium text-charcoal">{formatPrice(product.basePrice)}</p>
            {onSale && <p className="text-xs text-taupe line-through">{formatPrice(product.compareAtPrice!)}</p>}
          </div>
        </div>
      </Link>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div>
      <div className="skeleton aspect-[3/4] w-full rounded-2xl" />
      <div className="skeleton mt-4 h-3 w-1/3" />
      <div className="skeleton mt-2 h-4 w-2/3" />
    </div>
  );
}
