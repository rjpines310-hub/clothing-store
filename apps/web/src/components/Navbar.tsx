import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "react-query";
import { useAuth } from "../hooks/useAuth";
import { useScrollY } from "../hooks/useMotion";
import { api } from "../lib/api";
import { ShoppingBag, Search, Heart, User as UserIcon, ArrowRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const LINKS = [
  { to: "/shop", label: "Shop" },
  { to: "/shop?collection=new", label: "New In" },
  { to: "/wishlist", label: "Wishlist" },
  { to: "/orders", label: "Orders" },
];

export default function Navbar() {
  const { user, logout, isAuthenticated, loading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [q, setQ] = useState("");
  const scrollY = useScrollY();
  const lastY = useRef(0);
  const [hidden, setHidden] = useState(false);

  const { data: cart } = useQuery({
    queryKey: ["cart"],
    queryFn: async () => (await api.get("/cart")).data.data,
    retry: false,
  });
  const cartCount: number = (cart?.items ?? []).reduce((n: number, i: any) => n + i.quantity, 0);

  // Bump the bag icon whenever the count changes
  const [bump, setBump] = useState(false);
  useEffect(() => {
    if (!cartCount) return;
    setBump(true);
    const t = setTimeout(() => setBump(false), 600);
    return () => clearTimeout(t);
  }, [cartCount]);

  useEffect(() => {
    setHidden(scrollY > 400 && scrollY > lastY.current && !open);
    lastY.current = scrollY;
  }, [scrollY, open]);

  useEffect(() => {
    setOpen(false);
    setSearchOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  const isAuthPage = ["/login", "/register"].includes(location.pathname);
  const overHero = location.pathname === "/" && scrollY < 80 && !open && !searchOpen;
  const docHeight = typeof document !== "undefined" ? document.documentElement.scrollHeight - window.innerHeight : 1;
  const progress = Math.min(1, scrollY / Math.max(1, docHeight));

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/shop${q ? `?q=${encodeURIComponent(q)}` : ""}`);
  };

  const tone = overHero ? "text-ivory" : "text-charcoal";

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-700 ease-luxe ${hidden ? "-translate-y-full" : ""} ${
          overHero ? "bg-transparent" : "bg-ivory/80 backdrop-blur-xl shadow-[0_1px_0_rgba(139,125,123,0.15)]"
        }`}
      >
        <div className={`container-luxury grid h-16 grid-cols-[1fr_auto_1fr] items-center md:h-20 ${tone} transition-colors duration-500`}>
          {/* Left: menu + links */}
          <div className="flex items-center gap-8">
            <button
              onClick={() => setOpen(!open)}
              aria-label="Menu"
              aria-expanded={open}
              className="group relative flex h-8 w-8 flex-col items-start justify-center gap-1.5 lg:hidden"
            >
              <span className={`h-px w-6 bg-current transition-all duration-500 ease-luxe ${open ? "translate-y-[3.5px] rotate-45" : ""}`} />
              <span className={`h-px bg-current transition-all duration-500 ease-luxe ${open ? "w-6 -translate-y-[3.5px] -rotate-45" : "w-4 group-hover:w-6"}`} />
            </button>
            <nav className="hidden items-center gap-8 lg:flex">
              {LINKS.slice(0, 2).map((l) => (
                <NavLink
                  key={l.label}
                  to={l.to}
                  end
                  className={({ isActive }) => `link-underline text-[11px] font-medium uppercase tracking-[0.25em] ${isActive && l.to === "/shop" ? "active" : ""}`}
                >
                  {l.label}
                </NavLink>
              ))}
            </nav>
          </div>

          {/* Center: wordmark */}
          <Link to="/" className="serif text-xl font-medium tracking-tight md:text-2xl">
            Refined<span className="text-gold">.</span>
            <span className="hidden sm:inline">Elegance</span>
          </Link>

          {/* Right: actions */}
          <div className="flex items-center justify-end gap-5">
            <button onClick={() => setSearchOpen((s) => !s)} aria-label="Search" className="transition-transform duration-300 hover:scale-110">
              <Search className="h-[18px] w-[18px]" strokeWidth={1.5} />
            </button>
            <Link to="/wishlist" aria-label="Wishlist" className="hidden transition-transform duration-300 hover:scale-110 sm:block">
              <Heart className="h-[18px] w-[18px]" strokeWidth={1.5} />
            </Link>
            {isAuthenticated && !loading && user ? (
              <div className="group relative hidden lg:block">
                <button className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.25em]">
                  <UserIcon className="h-[18px] w-[18px]" strokeWidth={1.5} /> {user.firstName}
                </button>
                <div className="invisible absolute right-0 top-full translate-y-2 pt-3 opacity-0 transition-all duration-300 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                  <div className="w-44 rounded-xl border border-taupe/15 bg-ivory p-2 text-sm text-charcoal shadow-xl">
                    <Link to="/orders" className="block rounded-lg px-3 py-2 hover:bg-beige">Orders</Link>
                    <Link to="/wishlist" className="block rounded-lg px-3 py-2 hover:bg-beige">Wishlist</Link>
                    <button onClick={logout} className="block w-full rounded-lg px-3 py-2 text-left text-crimson hover:bg-beige">Sign out</button>
                  </div>
                </div>
              </div>
            ) : (
              <Link to="/login" aria-label="Sign in" className="hidden transition-transform duration-300 hover:scale-110 lg:block">
                <UserIcon className="h-[18px] w-[18px]" strokeWidth={1.5} />
              </Link>
            )}
            {!isAuthPage && (
              <Link to="/cart" aria-label="Cart" className={`relative ${bump ? "animate-bag-bump" : ""}`}>
                <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.5} />
                {cartCount > 0 && (
                  <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[9px] font-semibold text-obsidian">
                    {cartCount}
                  </span>
                )}
              </Link>
            )}
          </div>
        </div>

        {/* Search drawer */}
        <div
          className={`grid overflow-hidden bg-ivory transition-[grid-template-rows] duration-500 ease-luxe ${
            searchOpen ? "grid-rows-[1fr] border-t border-taupe/10" : "invisible grid-rows-[0fr]"
          }`}
        >
          <div className="min-h-0">
            <form onSubmit={submitSearch} className="container-luxury flex items-center gap-4 py-6">
              <Search className="h-5 w-5 text-taupe" strokeWidth={1.5} />
              <input
                autoFocus={searchOpen}
                className="serif w-full bg-transparent text-2xl text-charcoal placeholder:text-taupe/40 focus:outline-none md:text-3xl"
                placeholder="Search linen, silk, outerwear…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
              <button type="submit" aria-label="Submit search" className="text-charcoal">
                <ArrowRight className="h-5 w-5" />
              </button>
            </form>
          </div>
        </div>

        {/* Scroll progress */}
        <div className="absolute bottom-0 left-0 h-px w-full origin-left bg-gold" style={{ transform: `scaleX(${progress})` }} />
      </header>

      {/* Full-screen mobile menu */}
      <div
        className={`fixed inset-0 z-40 flex flex-col bg-obsidian px-6 pb-10 pt-28 text-ivory transition-[clip-path] duration-[900ms] ease-in-out-luxe lg:hidden ${
          open ? "[clip-path:inset(0_0_0_0)]" : "pointer-events-none [clip-path:inset(0_0_100%_0)]"
        }`}
      >
        <nav className="flex flex-col gap-2">
          {[...LINKS, { to: "/cart", label: "Bag" }].map((l, i) => (
            <div key={l.label} className="overflow-hidden">
              <Link
                to={l.to}
                className={`serif block text-5xl transition-transform duration-700 ease-luxe hover:text-gold ${open ? "translate-y-0" : "translate-y-full"}`}
                style={{ transitionDelay: open ? `${200 + i * 70}ms` : "0ms" }}
              >
                {l.label}
              </Link>
            </div>
          ))}
        </nav>
        <div className={`mt-auto flex items-end justify-between transition-opacity duration-700 ${open ? "opacity-100 delay-500" : "opacity-0"}`}>
          {isAuthenticated ? (
            <button onClick={logout} className="eyebrow text-ivory/70">Sign out</button>
          ) : (
            <Link to="/login" className="eyebrow text-ivory/70">Sign in / Register</Link>
          )}
          <span className="eyebrow text-ivory/30">SS · 26</span>
        </div>
      </div>
    </>
  );
}
