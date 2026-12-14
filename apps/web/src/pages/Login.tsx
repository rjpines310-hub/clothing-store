import { useEffect, useState } from "react";
import { useMutation } from "react-query";
import { api } from "../lib/api";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../hooks/useAuth";
import { SplitText } from "../components/motion";
import { IMAGES } from "../lib/demo";

type FormMode = "login" | "register";

function Field({ label, type = "text", value, onChange, autoComplete }: {
  label: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete?: string;
}) {
  // Floating label: sits in the input until focused or filled
  return (
    <label className="group relative block pt-5">
      <input
        type={type}
        value={value}
        autoComplete={autoComplete}
        onChange={(e) => onChange(e.target.value)}
        placeholder=" "
        className="input-luxury peer text-base"
      />
      <span className="pointer-events-none absolute left-1 top-8 text-sm text-taupe transition-all duration-300 ease-luxe peer-focus:top-0 peer-focus:text-[10px] peer-focus:uppercase peer-focus:tracking-[0.25em] peer-[:not(:placeholder-shown)]:top-0 peer-[:not(:placeholder-shown)]:text-[10px] peer-[:not(:placeholder-shown)]:uppercase peer-[:not(:placeholder-shown)]:tracking-[0.25em]">
        {label}
      </span>
    </label>
  );
}

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, loginDemo } = useAuth();
  const [mode, setMode] = useState<FormMode>(location.pathname === "/register" ? "register" : "login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");

  useEffect(() => {
    setMode(location.pathname === "/register" ? "register" : "login");
  }, [location.pathname]);

  const loginMutation = useMutation({
    mutationFn: async () => {
      await login(email, password);
    },
    onSuccess: () => {
      navigate("/");
    },
    onError: () => {
      toast.error("Invalid email or password");
    },
  });

  const registerMutation = useMutation({
    mutationFn: async () => {
      await api.post("/auth/register", { email, password, firstName, lastName });
    },
    onSuccess: () => {
      navigate("/");
    },
    onError: () => {
      toast.error("Registration failed");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "login") loginMutation.mutate();
    else registerMutation.mutate();
  };

  const busy = loginMutation.isLoading || registerMutation.isLoading;

  const handleDemo = () => {
    loginDemo();
    toast.success("Signed in as Demo Shopper");
    navigate("/");
  };

  return (
    <div className="grid min-h-[calc(100vh-5rem)] lg:grid-cols-2">
      <div className="grain relative hidden overflow-hidden bg-obsidian lg:block">
        <img src={IMAGES.lookbook[1]} alt="" className="absolute inset-0 h-full w-full animate-ken-burns object-cover opacity-75" />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian/80 to-transparent" />
        <div className="absolute bottom-12 left-12 right-12 text-ivory">
          <p className="eyebrow mb-4 text-gold">Members' Atelier</p>
          <p className="serif text-4xl leading-tight">
            Early access, private sales and a wardrobe that <em className="text-ivory/70">remembers you</em>.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-md">
          <p className="eyebrow mb-4 animate-slide-up">{mode === "login" ? "Sign in" : "Join Refined Elegance"}</p>
          <h1 key={mode} className="serif mb-3 text-5xl md:text-6xl">
            <SplitText text={mode === "login" ? "Welcome back" : "Create account"} stagger={30} />
          </h1>
          <p className="mb-10 text-taupe">{mode === "login" ? "Sign in to your account to continue." : "Become part of our community."}</p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className={`grid transition-[grid-template-rows] duration-500 ease-luxe ${mode === "register" ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
              <div className="min-h-0 overflow-hidden">
                <div className="grid gap-6 md:grid-cols-2">
                  <Field label="First name" value={firstName} onChange={setFirstName} autoComplete="given-name" />
                  <Field label="Last name" value={lastName} onChange={setLastName} autoComplete="family-name" />
                </div>
              </div>
            </div>
            <Field label="Email address" type="email" value={email} onChange={setEmail} autoComplete="email" />
            <Field label="Password" type="password" value={password} onChange={setPassword} autoComplete={mode === "login" ? "current-password" : "new-password"} />
            <button className="btn-luxury !mt-10 w-full py-4" disabled={busy}>
              {busy ? "Processing…" : mode === "login" ? "Sign in" : "Create account"}
              {!busy && <ArrowRight className="ml-3 h-4 w-4" />}
            </button>
          </form>

          {mode === "login" && (
            <button
              type="button"
              onClick={handleDemo}
              disabled={busy}
              className="mt-4 w-full border border-charcoal/20 py-4 text-xs uppercase tracking-[0.25em] text-charcoal transition-colors duration-300 hover:border-charcoal hover:bg-charcoal hover:text-ivory"
            >
              One-click demo sign in
            </button>
          )}

          <p className="mt-10 text-center text-sm text-taupe">
            {mode === "login" ? "New to Refined Elegance? " : "Already have an account? "}
            <button onClick={() => setMode(mode === "login" ? "register" : "login")} className="link-underline font-medium text-charcoal">
              {mode === "login" ? "Create an account" : "Sign in"}
            </button>
          </p>
          <p className="mt-6 text-center">
            <Link to="/shop" className="text-xs text-taupe hover:text-charcoal">Continue as guest</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
