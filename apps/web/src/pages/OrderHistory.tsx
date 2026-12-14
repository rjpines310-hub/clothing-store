import { useQuery } from "react-query";
import { api } from "../lib/api";
import { Link } from "react-router-dom";
import { Order } from "../types";
import { ArrowLeft, Package } from "lucide-react";
import { Reveal, SplitText } from "../components/motion";

export default function OrderHistory() {
  const { data, isLoading } = useQuery({
    queryKey: ["orders"],
    queryFn: async () => {
      const res = await api.get("/orders");
      return res.data.data;
    },
  });

  const orders = (data ?? []) as Order[];

  if (isLoading) {
    return (
      <div className="container-luxury space-y-4 py-20">
        {[0, 1, 2].map((i) => <div key={i} className="skeleton h-16 w-full" />)}
      </div>
    );
  }

  return (
    <div className="container-luxury py-12 px-4 lg:px-8">
      <nav className="mb-8 text-[11px] uppercase tracking-[0.2em] text-taupe">
        <Link to="/shop" className="group inline-flex items-center gap-2 hover:text-charcoal">
          <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-500 group-hover:-translate-x-1" /> Back to shop
        </Link>
      </nav>
      <h1 className="serif text-5xl md:text-7xl text-charcoal mb-12 border-b border-taupe/15 pb-8"><SplitText text="Order history" stagger={30} /></h1>
      {orders.length === 0 ? (
        <Reveal className="py-16 text-center">
          <Package className="mx-auto mb-6 h-12 w-12 animate-float text-taupe" strokeWidth={1.25} />
          <p className="serif mb-3 text-3xl">No orders yet</p>
          <p className="mb-10 text-taupe">When you place an order, it will appear here.</p>
          <Link to="/shop" className="btn-luxury">Start shopping</Link>
        </Reveal>
      ) : (
        <Reveal className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-taupe/20 text-[11px] uppercase tracking-[0.2em] text-taupe">
                <th className="pb-3">Order #</th>
                <th className="pb-3">Date</th>
                <th className="pb-3">Status</th>
                <th className="pb-3">Payment</th>
                <th className="pb-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o: Order) => (
                <tr key={o.id} className="border-b border-taupe/10 hover:bg-taupe/5 transition">
                  <td className="py-5 serif text-lg text-charcoal">{o.orderNumber}</td>
                  <td className="py-4 text-sm text-taupe">{new Date(o.createdAt).toLocaleDateString()}</td>
                  <td className="py-4 text-sm">{o.status === "DELIVERED" ? "Delivered" : o.status === "SHIPPED" ? "Shipped" : o.status === "PROCESSING" ? "Processing" : o.status === "CONFIRMED" ? "Confirmed" : o.status === "CANCELLED" ? "Cancelled" : "Pending"}</td>
                  <td className="py-4 text-sm text-taupe">{o.paymentStatus}</td>
                  <td className="py-4 text-sm font-medium text-charcoal text-right">€{parseFloat(o.total).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Reveal>
      )}
    </div>
  );
}
