import { useQuery, useMutation, useQueryClient } from "react-query";
import { api } from "../lib/api";
import { Link } from "react-router-dom";
import { ShoppingBag, Plus, Minus, X, ArrowRight, Lock } from "lucide-react";
import { formatPrice } from "../components/ProductCard";
import { Reveal, SplitText } from "../components/motion";

const PLACEHOLDER = "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&q=80";

export default function Cart() {
  const queryClient = useQueryClient();

  const { data: cart, isLoading } = useQuery({
    queryKey: ["cart"],
    queryFn: async () => {
      const res = await api.get("/cart");
      return res.data.data;
    },
    retry: false,
  });

  const updateMutation = useMutation({
    mutationFn: ({ itemId, quantity }: { itemId: string; quantity: number }) =>
      api.patch(`/cart/items/${itemId}`, { quantity }).then((r) => r.data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["cart"] }),
  });

  const removeMutation = useMutation({
    mutationFn: ({ itemId }: { itemId: string }) => api.delete(`/cart/items/${itemId}`).then((r) => r.data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["cart"] }),
  });

  const clearMutation = useMutation({
    mutationFn: () => api.delete("/cart").then((r) => r.data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["cart"] }),
  });

  const items = cart?.items ?? [];
  const subtotal = items.reduce((sum: number, i: any) => sum + parseFloat(i.unitPrice) * i.quantity, 0);
  const FREE_SHIPPING = 250;
  const toFree = Math.max(0, FREE_SHIPPING - subtotal);

  if (isLoading) {
    return (
      <div className="container-luxury grid gap-10 py-14 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {[0, 1, 2].map((i) => <div key={i} className="skeleton h-36 w-full" />)}
        </div>
        <div className="skeleton h-80 w-full" />
      </div>
    );
  }

  return (
    <div className="container-luxury py-14 md:py-20">
      <header className="mb-12 flex items-end justify-between border-b border-taupe/15 pb-8">
        <h1 className="serif text-5xl md:text-7xl">
          <SplitText text="Your Bag" />
        </h1>
        <Link to="/shop" className="link-underline mb-2 text-[11px] font-medium uppercase tracking-[0.25em]">Continue shopping</Link>
      </header>

      {items.length === 0 ? (
        <Reveal className="py-20 text-center">
          <div className="mx-auto mb-8 flex h-24 w-24 animate-float items-center justify-center rounded-full bg-beige">
            <ShoppingBag className="h-10 w-10 text-taupe" strokeWidth={1.25} />
          </div>
          <h2 className="serif mb-3 text-3xl">Your bag is empty</h2>
          <p className="mb-10 text-taupe">Add some timeless pieces to your wardrobe.</p>
          <Link to="/shop" className="btn-luxury">Start shopping <ArrowRight className="ml-3 h-4 w-4" /></Link>
        </Reveal>
      ) : (
        <div className="grid gap-12 lg:grid-cols-3">
          <div className="divide-y divide-taupe/15 lg:col-span-2">
            {items.map((item: any, i: number) => {
              const product = item.variant?.product;
              const image = product?.images?.[0]?.url || PLACEHOLDER;
              return (
                <Reveal key={item.id} delay={i * 80} className="flex gap-5 py-6 first:pt-0">
                  <Link to={`/shop/${product?.slug}`} className="group h-36 w-28 shrink-0 overflow-hidden rounded-2xl bg-beige">
                    <img src={image} alt={product?.name || "Product"} className="h-full w-full object-cover transition-transform duration-700 ease-luxe group-hover:scale-110" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <Link to={`/shop/${product?.slug}`} className="serif line-clamp-1 text-xl hover:text-taupe">
                          {product?.name}
                        </Link>
                        <p className="mt-1 text-xs text-taupe">{[item.size, item.color].filter(Boolean).join(" · ")} · SKU {item.sku}</p>
                      </div>
                      <button
                        onClick={() => removeMutation.mutate({ itemId: item.id })}
                        aria-label="Remove"
                        className="rounded-full p-2 text-taupe transition-all duration-300 hover:rotate-90 hover:bg-beige hover:text-crimson"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-auto flex items-center justify-between">
                      <div className="flex items-center rounded-full border border-taupe/25">
                        <button
                          onClick={() => updateMutation.mutate({ itemId: item.id, quantity: Math.max(1, item.quantity - 1) })}
                          aria-label="Decrease"
                          className="p-3 hover:text-taupe"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-6 text-center text-sm tabular-nums">{item.quantity}</span>
                        <button
                          onClick={() => updateMutation.mutate({ itemId: item.id, quantity: item.quantity + 1 })}
                          aria-label="Increase"
                          className="p-3 hover:text-taupe"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <p className="font-medium">{formatPrice(parseFloat(item.unitPrice) * item.quantity)}</p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
            <div className="pt-6">
              <button onClick={() => clearMutation.mutate()} className="link-underline text-xs text-taupe hover:text-charcoal">
                Clear bag
              </button>
            </div>
          </div>

          <Reveal delay={150} className="lg:col-span-1">
            <div className="rounded-3xl bg-beige p-8 lg:sticky lg:top-28">
              <h3 className="eyebrow mb-6 text-charcoal">Order summary</h3>
              <div className="mb-6">
                <p className="mb-3 text-xs text-taupe">
                  {toFree > 0 ? <>You're {formatPrice(toFree)} away from complimentary shipping</> : <>You've unlocked complimentary shipping ✦</>}
                </p>
                <div className="h-1 overflow-hidden rounded-full bg-taupe/15">
                  <div className="h-full rounded-full bg-gold transition-all duration-1000 ease-luxe" style={{ width: `${Math.min(100, (subtotal / FREE_SHIPPING) * 100)}%` }} />
                </div>
              </div>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between"><span className="text-taupe">Subtotal</span><span>{formatPrice(subtotal)}</span></div>
                <div className="flex justify-between"><span className="text-taupe">Shipping</span><span>Calculated at checkout</span></div>
              </div>
              <div className="mt-6 flex items-baseline justify-between border-t border-taupe/20 pt-6">
                <span className="eyebrow text-charcoal">Total</span>
                <span className="serif text-3xl">{formatPrice(subtotal)}</span>
              </div>
              <Link to="/checkout" className="btn-luxury mt-8 w-full py-4">
                Checkout <ArrowRight className="ml-3 h-4 w-4" />
              </Link>
              <p className="mt-4 flex items-center justify-center gap-2 text-xs text-taupe">
                <Lock className="h-3 w-3" /> Secure checkout · Free 14-day returns
              </p>
            </div>
          </Reveal>
        </div>
      )}
    </div>
  );
}
