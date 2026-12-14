import { useQuery, useMutation, useQueryClient } from "react-query";
import { api } from "../lib/api";
import { Link } from "react-router-dom";
import { Heart, X } from "lucide-react";
import { toast } from "sonner";
import { formatPrice } from "../components/ProductCard";
import { Reveal, SplitText } from "../components/motion";

const PLACEHOLDER = "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&q=80";

export default function Wishlist() {
  const queryClient = useQueryClient();

  const { data: wishlist, isLoading } = useQuery({
    queryKey: ["wishlist"],
    queryFn: async () => {
      const res = await api.get("/wishlist");
      return res.data.data;
    },
  });

  const removeMutation = useMutation({
    mutationFn: ({ itemId }: { itemId: string }) => api.delete(`/wishlist/items/${itemId}`).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wishlist"] });
      toast.success("Removed from wishlist");
    },
  });

  const items = wishlist ?? [];

  return (
    <div className="container-luxury py-14 md:py-20">
      <header className="mb-12 flex items-end justify-between border-b border-taupe/15 pb-8">
        <h1 className="serif text-5xl md:text-7xl">
          <SplitText text="Wishlist" />
        </h1>
        {!isLoading && <p className="eyebrow mb-2">{items.length} saved</p>}
      </header>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => <div key={i} className="skeleton aspect-[3/4] w-full rounded-2xl" />)}
        </div>
      ) : items.length === 0 ? (
        <Reveal className="py-20 text-center">
          <div className="mx-auto mb-8 flex h-24 w-24 animate-float items-center justify-center rounded-full bg-beige">
            <Heart className="h-10 w-10 text-crimson/70" strokeWidth={1.25} />
          </div>
          <h2 className="serif mb-3 text-3xl">Nothing saved yet</h2>
          <p className="mb-10 text-taupe">Save your favourite pieces and return to them anytime.</p>
          <Link to="/shop" className="btn-luxury">Discover the collection</Link>
        </Reveal>
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">
          {items.map((item: any, i: number) => {
            const product = item.variant?.product;
            return (
              <Reveal key={item.id} delay={(i % 4) * 90} className="group">
                <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-beige">
                  <Link to={`/shop/${product?.slug}`} data-cursor="View">
                    <img
                      src={product?.images?.[0]?.url || PLACEHOLDER}
                      alt={product?.name || "Product"}
                      className="h-full w-full object-cover transition-transform duration-[1200ms] ease-luxe group-hover:scale-110"
                    />
                  </Link>
                  <button
                    onClick={() => removeMutation.mutate({ itemId: item.id })}
                    aria-label="Remove from wishlist"
                    className="absolute right-3 top-3 rounded-full bg-ivory/90 p-2 backdrop-blur transition-all duration-300 hover:rotate-90 hover:text-crimson"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="mt-4 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link to={`/shop/${product?.slug}`} className="serif line-clamp-1 text-lg hover:text-taupe">{product?.name}</Link>
                    <p className="text-xs text-taupe">{[item.size, item.color].filter(Boolean).join(" · ")}</p>
                  </div>
                  <p className="shrink-0 text-sm font-medium">{formatPrice(item.variant.price)}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      )}
    </div>
  );
}
