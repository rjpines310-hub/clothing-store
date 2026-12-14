import { CSSProperties, Fragment, ReactNode, useEffect, useRef, useState } from "react";
import { hasFinePointer, prefersReducedMotion } from "../hooks/useMotion";

/** Splits text into letters that rise from behind a mask, one after another. */
export function SplitText({
  text,
  className = "",
  delay = 0,
  stagger = 35,
}: {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
}) {
  let i = 0;
  return (
    <span className={className} aria-label={text}>
      {text.split(" ").map((word, w) => (
        <Fragment key={w}>
          {w > 0 && " "}
          <span aria-hidden className="inline-block whitespace-nowrap">
            {[...word].map((ch) => {
              const d = delay + i++ * stagger;
              return (
                <span key={d} className="inline-block overflow-hidden px-[0.12em] -mx-[0.12em] pb-[0.22em] -mb-[0.22em] align-bottom">
                  <span className="inline-block animate-letter-up" style={{ animationDelay: `${d}ms` }}>
                    {ch}
                  </span>
                </span>
              );
            })}
          </span>
        </Fragment>
      ))}
    </span>
  );
}

/** Wraps children in a scroll-reveal; staggered via `delay`. */
export function Reveal({
  children,
  delay = 0,
  className = "",
  as: Tag = "div",
  clip = false,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "section" | "li" | "span";
  clip?: boolean;
}) {
  return (
    <Tag className={`${clip ? "reveal-clip" : "reveal"} ${className}`} style={{ "--delay": `${delay}ms` } as CSSProperties}>
      {children}
    </Tag>
  );
}

/** Infinite horizontal ticker. Content is duplicated so the loop is seamless. */
export function Marquee({
  items,
  className = "",
  reverse = false,
  separator = "✦",
}: {
  items: string[];
  className?: string;
  reverse?: boolean;
  separator?: string;
}) {
  const row = (hidden: boolean) => (
    <div className="flex shrink-0 items-center" aria-hidden={hidden}>
      {items.map((item, i) => (
        <span key={i} className="flex items-center">
          <span className="px-8">{item}</span>
          <span className="text-gold text-[0.5em]">{separator}</span>
        </span>
      ))}
    </div>
  );
  return (
    <div className={`overflow-hidden whitespace-nowrap ${className}`}>
      <div className={`flex w-max pause-on-hover ${reverse ? "animate-marquee-reverse" : "animate-marquee"}`}>
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}

/** Element drifts toward the pointer while hovered. */
export function Magnetic({ children, strength = 0.35, className = "" }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  const onMove = (e: React.MouseEvent) => {
    const el = ref.current;
    if (!el || !hasFinePointer()) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - (r.left + r.width / 2)) * strength;
    const y = (e.clientY - (r.top + r.height / 2)) * strength;
    el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  };
  const onLeave = () => {
    if (ref.current) ref.current.style.transform = "";
  };

  return (
    <span
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className={`inline-block transition-transform duration-500 ease-luxe ${className}`}
    >
      {children}
    </span>
  );
}

/**
 * Dot + trailing ring that follows the pointer. Grows over links/buttons and shows
 * a label for any element with `data-cursor="Label"`. Fine pointers only.
 */
export function CustomCursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");
  const [hovering, setHovering] = useState(false);
  const [enabled] = useState(() => hasFinePointer() && !prefersReducedMotion());

  useEffect(() => {
    if (!enabled) return;
    document.documentElement.classList.add("has-cursor");

    const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const trail = { ...pos };
    let frame = 0;

    const onMove = (e: MouseEvent) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      if (dot.current) dot.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
    };
    const onOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const labelled = target.closest<HTMLElement>("[data-cursor]");
      setLabel(labelled?.dataset.cursor ?? "");
      setHovering(!!target.closest("a, button, select, [role=button]"));
    };
    const loop = () => {
      trail.x += (pos.x - trail.x) * 0.16;
      trail.y += (pos.y - trail.y) * 0.16;
      if (ring.current) ring.current.style.transform = `translate3d(${trail.x}px, ${trail.y}px, 0)`;
      frame = requestAnimationFrame(loop);
    };
    loop();

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseover", onOver, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseover", onOver);
      document.documentElement.classList.remove("has-cursor");
    };
  }, [enabled]);

  if (!enabled) return null;

  const size = label ? 88 : hovering ? 56 : 32;
  return (
    <>
      <div ref={ring} className="pointer-events-none fixed left-0 top-0 z-[100] mix-blend-difference">
        <div
          className="flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white transition-all duration-500 ease-luxe"
          style={{ width: size, height: size, backgroundColor: label ? "white" : "transparent" }}
        >
          <span
            className={`text-[10px] font-medium uppercase tracking-[0.2em] text-black transition-opacity duration-300 ${label ? "opacity-100" : "opacity-0"}`}
          >
            {label}
          </span>
        </div>
      </div>
      <div ref={dot} className="pointer-events-none fixed left-0 top-0 z-[100] mix-blend-difference">
        <div className={`h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white transition-opacity ${label ? "opacity-0" : ""}`} />
      </div>
    </>
  );
}

const INTRO_KEY = "refined:intro";
const INTRO_MS = 2200;

function introSeen() {
  try {
    return !!sessionStorage.getItem(INTRO_KEY);
  } catch {
    return false;
  }
}

/** Milliseconds until the preloader is out of the way (0 if it won't play). */
export const introDelay = () => (introSeen() || prefersReducedMotion() ? 0 : INTRO_MS);

/** Branded intro: letters rise, a counter runs to 100, then the curtain lifts. Once per session. */
export function Preloader() {
  const [stage, setStage] = useState<"hidden" | "counting" | "leaving">(() => (introDelay() ? "counting" : "hidden"));
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (stage !== "counting") return;
    document.body.style.overflow = "hidden";
    const start = performance.now();
    const duration = 1800;
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      setCount(Math.round((1 - Math.pow(1 - t, 3)) * 100));
      if (t < 1) frame = requestAnimationFrame(tick);
      else setTimeout(() => setStage("leaving"), 250);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [stage]);

  useEffect(() => {
    if (stage !== "leaving") return;
    try {
      sessionStorage.setItem(INTRO_KEY, "1");
    } catch {
      /* ignore */
    }
    const t = setTimeout(() => {
      document.body.style.overflow = "";
      setStage("hidden");
    }, 1100);
    return () => clearTimeout(t);
  }, [stage]);

  if (stage === "hidden") return null;

  return (
    <div
      className={`fixed inset-0 z-[90] flex flex-col items-center justify-center bg-obsidian text-ivory transition-transform duration-[1100ms] ease-in-out-luxe ${
        stage === "leaving" ? "-translate-y-full" : ""
      }`}
    >
      <p className="eyebrow text-taupe mb-6 animate-fade-in">Est. 2026 · Atelier</p>
      <h1 className="serif text-5xl md:text-8xl font-normal tracking-tight">
        <SplitText text="Refined Elegance" stagger={50} delay={150} />
        <span className="text-gold animate-fade-in" style={{ animationDelay: "950ms" }}>.</span>
      </h1>
      <div className="mt-10 w-48 h-px bg-ivory/15 overflow-hidden">
        <div className="h-full bg-gold origin-left" style={{ transform: `scaleX(${count / 100})` }} />
      </div>
      <span className="absolute bottom-8 right-8 serif text-6xl md:text-8xl text-ivory/10 tabular-nums">{count}</span>
    </div>
  );
}
