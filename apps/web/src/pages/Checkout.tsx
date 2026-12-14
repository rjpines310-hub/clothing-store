import { useState } from "react";
import { useMutation, useQueryClient } from "react-query";
import { api } from "../lib/api";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, CreditCard } from "lucide-react";
import { Reveal, SplitText } from "../components/motion";

export default function Checkout() {
  const queryClient = useQueryClient();
  const [step, setStep] = useState("address");

  const [formData, setFormData] = useState({
    firstName: "", lastName: "", email: "", phone: "",
    addressLine1: "", addressLine2: "", city: "", state: "", postalCode: "", country: "PH",
  });

  const orderMutation = useMutation({
    mutationFn: async (body: any) => {
      const res = await api.post("/orders", body);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      setStep("payment");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Build cart items is handled server-side from cart; here we just place order from cart
    orderMutation.mutate({
      shippingAddressId: undefined,
      items: [],
      source: "ONLINE",
      customerNote: "",
    });
  };

  if (step === "payment") {
    return (
      <div className="container-luxury py-16 px-4 lg:px-8">
        <div className="max-w-md mx-auto text-center py-20 animate-slide-up">
          <div className="w-20 h-20 rounded-full bg-sage/15 flex items-center justify-center mx-auto mb-8 text-sage animate-float">
            <CreditCard className="w-8 h-8" />
          </div>
          <h2 className="serif text-5xl font-normal text-charcoal mb-3"><SplitText text="Payment" /></h2>
          <p className="text-taupe mb-6">Select your payment method to complete the order.</p>
          <div className="space-y-3">
            <button className="w-full btn-outline !justify-start !normal-case !tracking-normal !text-sm py-4">
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 border border-charcoal rounded flex items-center justify-center"><span className="text-[10px]">P</span></div>
                <span>PayMongo (GCash / Card) — PHP</span>
              </div>
            </button>
            <button className="w-full btn-outline !justify-start !normal-case !tracking-normal !text-sm py-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 border border-charcoal rounded flex items-center justify-center"><span className="text-[10px]">PP</span></div>
                <span>PayPal — International</span>
              </div>
            </button>
          </div>
          <p className="text-xs text-taupe/50 mt-6">Sandbox mode — no real charges in development.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container-luxury py-12 px-4 lg:px-8">
      <nav className="mb-8 text-[11px] uppercase tracking-[0.2em] text-taupe">
        <Link to="/cart" className="group inline-flex items-center gap-2 hover:text-charcoal">
          <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-500 group-hover:-translate-x-1" /> Back to bag
        </Link>
      </nav>
      <div className="max-w-2xl">
        <ol className="mb-8 flex items-center gap-3 text-[11px] uppercase tracking-[0.2em]">
          <li className="text-charcoal">01 Shipping</li>
          <li className="h-px w-10 bg-taupe/30" />
          <li className="text-taupe/60">02 Payment</li>
        </ol>
        <h1 className="serif text-5xl md:text-6xl text-charcoal mb-12"><SplitText text="Shipping details" stagger={25} /></h1>
        <Reveal as="div">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-charcoal">First name</label>
              <input className="input-luxury" value={formData.firstName} onChange={(e) => setFormData({ ...formData, firstName: e.target.value })} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-charcoal">Last name</label>
              <input className="input-luxury" value={formData.lastName} onChange={(e) => setFormData({ ...formData, lastName: e.target.value })} />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-charcoal">Email</label>
            <input type="email" className="input-luxury" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-charcoal">Phone</label>
            <input className="input-luxury" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-charcoal">Address line 1</label>
            <input className="input-luxury" value={formData.addressLine1} onChange={(e) => setFormData({ ...formData, addressLine1: e.target.value })} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-charcoal">City</label>
            <input className="input-luxury" value={formData.city} onChange={(e) => setFormData({ ...formData, city: e.target.value })} />
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-charcoal">State / Province</label>
              <input className="input-luxury" value={formData.state} onChange={(e) => setFormData({ ...formData, state: e.target.value })} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-charcoal">Postal code</label>
              <input className="input-luxury" value={formData.postalCode} onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })} />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-charcoal">Country</label>
            <select className="input-luxury" value={formData.country} onChange={(e) => setFormData({ ...formData, country: e.target.value })}>
              <option>PH</option><option>US</option><option>SG</option><option>JP</option><option>UK</option><option>AE</option><option>CA</option>
            </select>
          </div>
          <p className="text-xs text-taupe/50">Shipping calculated based on destination. Domestic (PH) and international options available.</p>
          <button className="btn-luxury w-full py-4 mt-4" disabled={orderMutation.isLoading}>
            {orderMutation.isLoading ? "Placing order…" : <>Continue to payment <ArrowRight className="ml-3 h-4 w-4" /></>}
          </button>
        </form>
        </Reveal>
      </div>
    </div>
  );
}
