import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Magnetic, SplitText, introDelay } from "./motion";
import { hasFinePointer, prefersReducedMotion } from "../hooks/useMotion";

const img = (id: string) => `https://images.unsplash.com/${id}?w=2200&q=85&auto=format&fit=crop`;

type Slide = {
  eyebrow: string;
  top: string;
  bottom: string;
  subtitle: string;
  label: string;
  image: string;
  focus: string;
};

const SLIDES: Slide[] = [
  {
    eyebrow: "Collection N°07 — Spring Summer 2026",
    top: "Refined",
    bottom: "Elegance",
    subtitle: "Soft volumes, hand-finished silk and linen cut for slow summer days.",
    label: "Collection",
    image: img("photo-1581044777550-4cfa60707c03"),
    focus: "50% 25%",
  },
  {
    eyebrow: "The Tailoring Edit",
    top: "Quiet",
    bottom: "Power",
    subtitle: "Sculpted coats and precise lines — authority without saying a word.",
    label: "Tailoring",
    image: img("photo-1554412933-514a83d2f3c8"),
    focus: "50% 20%",
  },
  {
    eyebrow: "Menswear — New Season",
    top: "Bold",
    bottom: "Restraint",
    subtitle: "Supple leather and crisp shirting, made to age beautifully with you.",
    label: "Menswear",
    image: img("photo-1487222477894-8943e31ef7b2"),
    focus: "50% 20%",
  },
];

const SLIDE_MS = 7000;

/**
 * Full-screen hero. Each slide is shown in monochrome with a colour "lens" that follows
 * the pointer (or drifts on its own when idle / on touch); press and hold floods the
 * frame with colour. Slides change with a curtain wipe; on scroll the frame shrinks
 * into a rounded card. All per-frame motion is written to CSS variables, so React only
 * re-renders on slide changes.
 */
export default function Hero({ content }: { content?: any }) {
  const slides = useMemo(() => {
    if (!content?.title) return SLIDES;
    const words = String(content.title).split(" ");
    const first: Slide = {
      ...SLIDES[0],
      top: words.length > 1 ? words.slice(0, -1).join(" ") : words[0],
      bottom: words.length > 1 ? words[words.length - 1] : "",
      subtitle: content.subtitle || SLIDES[0].subtitle,
      image: content.content?.imageUrl || content.imageUrl || SLIDES[0].image,
    };
    return [first, ...SLIDES.slice(1)];
  }, [content]);

  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const holdingRef = useRef(false);
  const [index, setIndex] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [holding, setHolding] = useState(false);
  // Hold the entrance choreography until the intro curtain has lifted
  const [d] = useState(introDelay);

  const go = (i: number) => {
    if (i === index) return;
    setPrev(index);
    setIndex(i);
  };
  const next = () => go((index + 1) % slides.length);

  const setHold = (v: boolean) => {
    holdingRef.current = v;
    setHolding(v);
  };

  // Pointer-driven lens, parallax and scroll shrink
  useEffect(() => {
    const section = sectionRef.current;
    const frame = frameRef.current;
    if (!section || !frame) return;

    const reduced = prefersReducedMotion();
    const fine = hasFinePointer();
    const startAt = performance.now() + d + 300;
    const target = { x: frame.offsetWidth * 0.62, y: frame.offsetHeight * 0.42 };
    const lens = { ...target };
    const tilt = { x: 0, y: 0 };
    const tiltTarget = { x: 0, y: 0 };
    let radius = 0;
    let lastMove = -Infinity;
    let frameId = 0;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && !holdingRef.current) return;
      const r = frame.getBoundingClientRect();
      const scale = r.width / frame.offsetWidth;
      target.x = (e.clientX - r.left) / scale;
      target.y = (e.clientY - r.top) / scale;
      tiltTarget.x = (e.clientX - r.left) / r.width - 0.5;
      tiltTarget.y = (e.clientY - r.top) / r.height - 0.5;
      lastMove = performance.now();
    };

    const loop = (now: number) => {
      const w = frame.offsetWidth;
      const h = frame.offsetHeight;
      const rect = section.getBoundingClientRect();
      const sp = Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height)));

      if (rect.bottom > 0) {
        // Drift on a slow Lissajous path when the pointer is idle
        if (now - lastMove > 2500 || !fine) {
          const t = now / 1000;
          target.x = w * (0.6 + 0.16 * Math.sin(t * 0.45));
          target.y = h * (0.42 + 0.14 * Math.sin(t * 0.7 + 1));
          tiltTarget.x = tiltTarget.y = 0;
        }
        const ease = now - lastMove > 2500 ? 0.035 : 0.14;
        lens.x += (target.x - lens.x) * ease;
        lens.y += (target.y - lens.y) * ease;
        tilt.x += (tiltTarget.x - tilt.x) * 0.06;
        tilt.y += (tiltTarget.y - tilt.y) * 0.06;

        const base = Math.max(130, Math.min(w, h) * 0.24);
        const full = Math.hypot(w, h);
        const goal = reduced ? full : now < startAt ? 0 : holdingRef.current ? full : base;
        radius += (goal - radius) * (holdingRef.current ? 0.07 : 0.09);

        const s = section.style;
        s.setProperty("--x", `${lens.x}px`);
        s.setProperty("--y", `${lens.y}px`);
        s.setProperty("--r", `${radius}px`);
        s.setProperty("--mx", tilt.x.toFixed(4));
        s.setProperty("--my", tilt.y.toFixed(4));
        s.setProperty("--sp", sp.toFixed(4));
      }
      frameId = requestAnimationFrame(loop);
    };
    frameId = requestAnimationFrame(loop);

    const release = () => setHold(false);
    section.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    return () => {
      cancelAnimationFrame(frameId);
      section.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
    };
  }, [d]);

  const slide = slides[index];
  const textDelay = prev === null ? d + 350 : 550;

  return (
    <section
      ref={sectionRef}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest("a, button")) return;
        setHold(true);
        // Touch: start the lens where the finger is
        const r = frameRef.current!.getBoundingClientRect();
        const scale = r.width / frameRef.current!.offsetWidth;
        sectionRef.current!.style.setProperty("--x", `${(e.clientX - r.left) / scale}px`);
        sectionRef.current!.style.setProperty("--y", `${(e.clientY - r.top) / scale}px`);
      }}
      className="relative isolate h-[100svh] min-h-[680px] select-none bg-ivory"
      style={{ "--x": "60%", "--y": "42%", "--r": "0px", "--mx": 0, "--my": 0, "--sp": 0 } as React.CSSProperties}
    >
      <div
        ref={frameRef}
        className="grain absolute inset-0 origin-top overflow-hidden bg-obsidian will-change-transform"
        style={{
          transform: "scale(calc(1 - var(--sp) * 0.1))",
          borderRadius: "calc(var(--sp) * 56px)",
        }}
      >
        {/* Slides */}
        {slides.map((s, i) => {
          const state = i === index ? "active" : i === prev ? "prev" : "idle";
          const layer = { transform: "translate3d(calc(var(--mx) * -28px), calc(var(--my) * -18px), 0) scale(1.08)" };
          const imgClass = `h-full w-full object-cover ${state !== "idle" ? "animate-hero-zoom" : ""}`;
          return (
            <div
              key={s.image}
              className={`absolute inset-0 ${state === "active" ? "z-20" : state === "prev" ? "z-10" : "invisible z-0"}`}
            >
              <div className={`absolute inset-0 ${state === "active" && prev !== null ? "animate-hero-wipe" : ""}`}>
                {/* Monochrome base */}
                <div className="absolute inset-0" style={layer}>
                  <img
                    src={s.image}
                    alt=""
                    draggable={false}
                    className={`${imgClass} brightness-[0.5] contrast-[1.15] grayscale`}
                    style={{ objectPosition: s.focus }}
                  />
                </div>
                {/* Colour lens */}
                <div className="absolute inset-0" style={{ clipPath: "circle(var(--r) at var(--x) var(--y))" }}>
                  <div className="absolute inset-0" style={layer}>
                    <img
                      src={s.image}
                      alt={`${s.top} ${s.bottom}`}
                      draggable={false}
                      className={`${imgClass} saturate-[1.15]`}
                      style={{ objectPosition: s.focus }}
                    />
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Lens ring */}
        <div
          className={`pointer-events-none absolute z-30 rounded-full border border-ivory/40 transition-opacity duration-500 ${holding ? "opacity-0" : "opacity-100"}`}
          style={{
            left: "var(--x)",
            top: "var(--y)",
            width: "calc(var(--r) * 2)",
            height: "calc(var(--r) * 2)",
            transform: "translate(-50%, -50%)",
            boxShadow: "0 0 80px 10px rgba(184,155,106,0.18), inset 0 0 60px rgba(255,253,240,0.08)",
          }}
        />

        {/* Vignette */}
        <div className="pointer-events-none absolute inset-0 z-30 bg-gradient-to-t from-obsidian/85 via-obsidian/10 to-obsidian/50" />

        {/* Giant headline — difference blend inverts it where the lens passes */}
        <div
          className="pointer-events-none absolute inset-0 z-40 flex flex-col justify-center text-ivory mix-blend-difference"
          style={{
            transform: "translate3d(calc(var(--mx) * 36px), calc(var(--my) * 22px + var(--sp) * -160px), 0)",
            opacity: "calc(1 - var(--sp) * 1.6)",
          }}
        >
          <h1 key={index} className="container-luxury serif font-normal leading-[0.84] tracking-[-0.035em]">
            <span className="block text-[17vw] uppercase md:text-[14.5vw] xl:text-[13rem]">
              <SplitText text={slide.top} delay={textDelay} stagger={45} />
            </span>
            {slide.bottom && (
              <em className="block pr-[2vw] text-right text-[17vw] md:text-[14.5vw] xl:text-[13rem]">
                <SplitText text={slide.bottom} delay={textDelay + slide.top.length * 45 + 80} stagger={45} />
              </em>
            )}
          </h1>
        </div>

        {/* Top meta row */}
        <div className="absolute inset-x-0 top-24 z-50 md:top-28" style={{ opacity: "calc(1 - var(--sp) * 2)" }}>
          <div className="container-luxury flex items-start justify-between">
            <p key={`e${index}`} className="eyebrow flex items-center gap-3 text-gold animate-slide-up" style={{ animationDelay: `${textDelay}ms` }}>
              <span className="h-px w-10 bg-gold" /> {slide.eyebrow}
            </p>
            <Link to="/shop" aria-label="Shop the collection" className="group relative hidden h-28 w-28 items-center justify-center md:flex">
              <svg viewBox="0 0 100 100" className="absolute inset-0 animate-spin-slow">
                <defs>
                  <path id="hero-badge" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
                </defs>
                <text className="fill-ivory text-[9.5px] uppercase tracking-[0.32em]">
                  <textPath href="#hero-badge">Shop the collection · SS26 ·</textPath>
                </text>
              </svg>
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gold text-obsidian transition-transform duration-500 ease-luxe group-hover:scale-125">
                <ArrowUpRight className="h-5 w-5 transition-transform duration-500 group-hover:rotate-45" />
              </span>
            </Link>
          </div>
        </div>

        {/* Bottom HUD */}
        <div className="absolute inset-x-0 bottom-0 z-50 pb-8 md:pb-10" style={{ opacity: "calc(1 - var(--sp) * 2)" }}>
          <div className="container-luxury flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <div className="max-w-sm">
              <p key={`s${index}`} className="mb-6 text-sm leading-relaxed text-ivory/75 animate-slide-up md:text-base" style={{ animationDelay: `${textDelay + 300}ms` }}>
                {slide.subtitle}
              </p>
              <div className="flex items-center gap-5 animate-slide-up" style={{ animationDelay: `${d + 900}ms` }}>
                <Magnetic>
                  <Link to="/shop" className="btn-luxury btn-light px-8 py-4">
                    Shop now <ArrowRight className="ml-3 h-4 w-4" />
                  </Link>
                </Magnetic>
                <span className="hidden items-center gap-2 whitespace-nowrap text-[10px] uppercase tracking-[0.25em] text-ivory/50 lg:flex">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-gold" />
                  </span>
                  {hasFinePointer() ? "Hold to reveal colour" : "Touch & hold"}
                </span>
              </div>
            </div>

            {/* Slide tabs with timed progress */}
            <div className="grid grid-cols-3 gap-4 animate-fade-in md:w-[440px]" style={{ animationDelay: `${d + 1100}ms` }}>
              {slides.map((s, i) => (
                <button key={s.label} onClick={() => go(i)} className="group text-left">
                  <span className={`mb-3 flex items-baseline gap-2 transition-colors duration-500 ${i === index ? "text-ivory" : "text-ivory/40 group-hover:text-ivory/80"}`}>
                    <span className="serif text-lg tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                    <span className="hidden truncate text-[10px] uppercase tracking-[0.2em] sm:inline">{s.label}</span>
                  </span>
                  <span className="block h-px w-full overflow-hidden bg-ivory/20">
                    {i === index ? (
                      <span
                        key={`p${index}`}
                        onAnimationEnd={next}
                        className="block h-full w-full origin-left animate-hero-progress bg-gold"
                        style={{
                          animationDuration: `${SLIDE_MS}ms`,
                          animationDelay: prev === null ? `${d}ms` : "0ms",
                          animationPlayState: holding ? "paused" : "running",
                        }}
                      />
                    ) : (
                      <span className={`block h-full bg-ivory/60 transition-all duration-700 ${i < index ? "w-full" : "w-0"}`} />
                    )}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
