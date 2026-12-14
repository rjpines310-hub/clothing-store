import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { useElementProgress } from "../hooks/useMotion";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [ref, progress] = useElementProgress<HTMLElement>();

  const subscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    toast.success("Welcome to the atelier — check your inbox.");
    setEmail("");
  };

  return (
    <footer ref={ref} className="grain relative mt-24 overflow-hidden bg-obsidian text-ivory">
      <div className="container-luxury relative z-10 pt-20">
        <div className="grid gap-14 border-b border-ivory/10 pb-16 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="eyebrow mb-4 text-gold">The Letter</p>
            <h3 className="serif text-3xl leading-tight md:text-4xl">
              First access to new collections, <em className="text-ivory/60">private sales</em> and atelier notes.
            </h3>
            <form onSubmit={subscribe} className="mt-8 flex items-center border-b border-ivory/30 transition-colors focus-within:border-gold">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                className="w-full bg-transparent py-4 text-sm text-ivory placeholder:text-ivory/40 focus:outline-none"
              />
              <button aria-label="Subscribe" className="group p-2">
                <ArrowRight className="h-5 w-5 transition-transform duration-500 ease-luxe group-hover:translate-x-1" />
              </button>
            </form>
          </div>
          <div className="grid grid-cols-2 gap-8 text-sm sm:grid-cols-3 lg:col-span-6 lg:col-start-7">
            {[
              { title: "Shop", links: [["New In", "/shop"], ["Women", "/shop"], ["Men", "/shop"], ["Wishlist", "/wishlist"]] },
              { title: "Client Care", links: [["Shipping", "#"], ["Returns", "#"], ["Size Guide", "#"], ["Contact", "#"]] },
              { title: "Maison", links: [["About", "#"], ["Atelier", "#"], ["Journal", "#"], ["Careers", "#"]] },
            ].map((col) => (
              <div key={col.title}>
                <p className="eyebrow mb-5 text-ivory/40">{col.title}</p>
                <ul className="space-y-3">
                  {col.links.map(([label, to]) => (
                    <li key={label}>
                      <Link to={to} className="link-underline text-ivory/80 transition-colors hover:text-ivory">
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3 py-6 text-xs text-ivory/40 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Refined Elegance. All rights reserved.</p>
          <p>Crafted slowly · Worn endlessly</p>
        </div>
      </div>

      {/* Giant wordmark that slides up as the footer enters */}
      <div className="pointer-events-none relative z-0 -mb-[3vw] select-none overflow-hidden">
        <p
          className="serif whitespace-nowrap text-center text-[19vw] leading-[0.85] text-ivory/[0.06]"
          style={{ transform: `translateY(${(1 - Math.min(1, progress * 1.6)) * 60}%)` }}
        >
          Refined<span className="text-gold/30">.</span>
        </p>
      </div>
    </footer>
  );
}
