import { useEffect, useRef, useState, type ReactNode, type CSSProperties } from "react";
import rough from "roughjs";

type Shape = "rect" | "pill" | "circle";

interface RoughBoxProps {
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
  shape?: Shape;
  fill?: string;
  fillStyle?: "hachure" | "solid" | "zigzag" | "cross-hatch" | "dots";
  stroke?: string;
  strokeWidth?: number;
  roughness?: number;
  bowing?: number;
  seed?: number;
  radius?: number;
  padding?: number;
  as?: "div" | "button" | "a" | "span";
  onClick?: () => void;
  disabled?: boolean;
  title?: string;
  hoverLift?: boolean;
}

function hashSeed(s: string | number): number {
  const str = String(s);
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h) % 2 ** 31;
}

let counter = 0;
export function RoughBox({
  children,
  className = "",
  style,
  shape = "rect",
  fill,
  fillStyle = "hachure",
  stroke = "rgba(30,30,30,0.88)",
  strokeWidth = 1.35,
  roughness = 1.15,
  bowing = 0.7,
  seed,
  radius = 9,
  as = "div",
  onClick,
  disabled,
  title,
  hoverLift = false,
}: RoughBoxProps) {
  const ref = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const seedRef = useRef<number>(seed ?? hashSeed(++counter));

  useEffect(() => {
    if (!ref.current) return;
    const el = ref.current;
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect();
      setSize({ w: Math.round(r.width), h: Math.round(r.height) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!svgRef.current || size.w === 0 || size.h === 0) return;
    const svg = svgRef.current;
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    const rc = rough.svg(svg);
    const pad = strokeWidth + 2;
    const w = Math.max(1, size.w - pad * 2);
    const h = Math.max(1, size.h - pad * 2);
    const opts = {
      stroke,
      strokeWidth,
      roughness,
      bowing,
      seed: seedRef.current,
      fill,
      fillStyle,
      fillWeight: 1.2,
      hachureGap: 4,
    };
    let node: SVGGElement | null = null;
    if (shape === "circle") {
      const d = Math.min(w, h);
      node = rc.circle(pad + w / 2, pad + h / 2, d, opts);
    } else if (shape === "pill") {
      const r = h / 2;
      node = rc.path(pillPath(pad, pad, w, h, r), opts);
    } else {
      node = rc.path(roundedRectPath(pad, pad, w, h, radius), opts);
    }
    if (node) svg.appendChild(node);
  }, [size, shape, fill, fillStyle, stroke, strokeWidth, roughness, bowing, radius]);

  const Comp: any = as;
  const interactive = !!onClick && !disabled;
  return (
    <Comp
      ref={ref as any}
      onClick={disabled ? undefined : onClick}
      title={title}
      className={`relative isolate ${interactive ? "cursor-pointer" : ""} ${hoverLift ? "transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0" : ""} ${className}`}
      style={style}
    >
      <svg
        ref={svgRef}
        width={size.w}
        height={size.h}
        className="pointer-events-none absolute inset-0 -z-10"
        aria-hidden
      />
      {children}
    </Comp>
  );
}

function roundedRectPath(x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2);
  return `M${x + rr},${y} L${x + w - rr},${y} Q${x + w},${y} ${x + w},${y + rr} L${x + w},${y + h - rr} Q${x + w},${y + h} ${x + w - rr},${y + h} L${x + rr},${y + h} Q${x},${y + h} ${x},${y + h - rr} L${x},${y + rr} Q${x},${y} ${x + rr},${y} Z`;
}
function pillPath(x: number, y: number, w: number, h: number, r: number) {
  return roundedRectPath(x, y, w, h, r);
}

interface RoughProgressProps {
  value: number; // 0..1
  color?: string;
  height?: number;
  seed?: number;
  className?: string;
}
export function RoughProgress({ value, color = "#2F9E44", height = 5, seed, className = "" }: RoughProgressProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [w, setW] = useState(0);
  const seedRef = useRef<number>(seed ?? hashSeed(++counter));
  const [anim, setAnim] = useState(0);

  useEffect(() => {
    if (!wrapRef.current) return;
    const ro = new ResizeObserver(() => setW(Math.round(wrapRef.current!.getBoundingClientRect().width)));
    ro.observe(wrapRef.current);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const from = anim;
    const to = Math.max(0, Math.min(1, value));
    const dur = 800;
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / dur);
      const eased = 1 - Math.pow(1 - k, 3);
      setAnim(from + (to - from) * eased);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  useEffect(() => {
    if (!svgRef.current || w === 0) return;
    const svg = svgRef.current;
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    const rc = rough.svg(svg);
    const pad = 2;
    const y = height / 2;
    const bw = w - pad * 2;
    // hairline track
    svg.appendChild(
      rc.line(pad, y, pad + bw, y, {
        stroke: "rgba(30,30,30,0.35)",
        strokeWidth: 1.1,
        roughness: 1,
        bowing: 0.5,
        seed: seedRef.current,
      }),
    );
    const fillW = Math.max(0, bw * anim);
    if (fillW > 2) {
      svg.appendChild(
        rc.line(pad, y, pad + fillW, y, {
          stroke: color,
          strokeWidth: 2.4,
          roughness: 0.9,
          bowing: 0.4,
          seed: seedRef.current + 1,
        }),
      );
    }
  }, [w, anim, color, height]);

  return (
    <div ref={wrapRef} className={`relative w-full ${className}`} style={{ height }}>
      <svg ref={svgRef} width={w} height={height} className="absolute inset-0" aria-hidden />
    </div>
  );
}

interface RoughRingProps {
  value: number; // 0..1
  size?: number;
  stroke?: string;
  children?: ReactNode;
  seed?: number;
}
export function RoughRing({ value, size = 120, stroke = "#2F9E44", children, seed }: RoughRingProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const seedRef = useRef<number>(seed ?? hashSeed(++counter));

  useEffect(() => {
    if (!svgRef.current) return;
    const svg = svgRef.current;
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    const rc = rough.svg(svg);
    const cx = size / 2;
    const cy = size / 2;
    const r = size / 2 - 8;
    // outer thin circle
    svg.appendChild(
      rc.circle(cx, cy, r * 2, {
        stroke: "#1E1E1E",
        strokeWidth: 1.2,
        roughness: 1.6,
        seed: seedRef.current,
      }),
    );
    // progress arc drawn as many short segments approximating an arc
    const v = Math.max(0.001, Math.min(1, value));
    const steps = Math.max(4, Math.round(40 * v));
    const startA = -Math.PI / 2;
    const endA = startA + Math.PI * 2 * v;
    const pts: [number, number][] = [];
    for (let i = 0; i <= steps; i++) {
      const a = startA + ((endA - startA) * i) / steps;
      pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
    svg.appendChild(
      rc.curve(pts, {
        stroke,
        strokeWidth: 4,
        roughness: 1.2,
        bowing: 0.8,
        seed: seedRef.current + 3,
      }),
    );
  }, [value, size, stroke]);

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg ref={svgRef} width={size} height={size} aria-hidden />
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  );
}

interface RoughCheckProps {
  size?: number;
  color?: string;
  seed?: number;
  filled?: boolean;
}
export function RoughCheck({ size = 20, color = "#2F9E44", seed, filled = true }: RoughCheckProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const seedRef = useRef<number>(seed ?? hashSeed(++counter));
  useEffect(() => {
    if (!svgRef.current) return;
    const svg = svgRef.current;
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    const rc = rough.svg(svg);
    svg.appendChild(
      rc.circle(size / 2, size / 2, size - 3, {
        stroke: color,
        strokeWidth: 1.6,
        roughness: 1.5,
        seed: seedRef.current,
        fill: filled ? color : undefined,
        fillStyle: "solid",
      }),
    );
    svg.appendChild(
      rc.path(
        `M${size * 0.28},${size * 0.52} L${size * 0.45},${size * 0.68} L${size * 0.74},${size * 0.36}`,
        {
          stroke: filled ? "#ffffff" : color,
          strokeWidth: 2,
          roughness: 0.8,
          seed: seedRef.current + 2,
        },
      ),
    );
  }, [size, color, filled]);
  return <svg ref={svgRef} width={size} height={size} aria-hidden />;
}
