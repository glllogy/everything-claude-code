import React from "react";
import {
  AbsoluteFill,
  Composition,
  Easing,
  Img,
  OffthreadVideo,
  Sequence,
  continueRender,
  delayRender,
  interpolate,
  random,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { Audio } from "@remotion/media";

// ---------- type: site display + editorial serif + site mono ----------
const SANS = "CutSaira";
const SERIF = "CutSerif";
const MONO = "CutAzeret";
if (typeof document !== "undefined") {
  const h = delayRender("cut-fonts");
  const fl = [
    new FontFace(SANS, `url(${staticFile("fonts/site-saira.woff2")})`, { weight: "100 900", stretch: "50% 125%" }),
    new FontFace(MONO, `url(${staticFile("fonts/site-azeret.woff2")})`, { weight: "100 900" }),
    new FontFace(SERIF, `url(${staticFile("fonts/instrument-serif-latin-400-italic.woff2")})`, { style: "italic", weight: "400" }),
    new FontFace(SERIF, `url(${staticFile("fonts/instrument-serif-latin-400-normal.woff2")})`, { style: "normal", weight: "400" }),
  ];
  fl.forEach((f) => document.fonts.add(f));
  Promise.all(fl.map((f) => f.load())).then(() => continueRender(h));
}

// ---------- site palette ----------
export const BG = "#050807";
export const PANEL = "#0b110f";
export const AQUA = "#3dffc0";
export const NEON = "#00ffad";
export const FW = "#f2f7f5";
export const ICE = "#d4eae2";
export const MUTE = "#98a49f";
export const DIM = "#6f7b76";
export const FAINT = "#4e5954";
export const CRIT = "#ff5c8a";
export const ALERT = "#f2b45a";
export const LINE = "rgba(210,232,224,0.10)";

export const W = 1920;
export const H = 1080;
export const C = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const out = Easing.bezier(0.16, 1, 0.3, 1);
export const io = Easing.bezier(0.65, 0, 0.35, 1);

// score: ~100 bpm, beat n at frame 16 + 18n. cut points follow the music.
const S = {
  slate: 0,
  five: 16,
  room: 124,
  question: 232,
  crypto: 340,
  bits: 420,
  timeline: 560,
  real: 668,
  quote: 765,
  crew: 900,
  stack: 1006,
  field: 1130,
  archive: 1169,
  clear: 1240,
  breath: 1308,
  zero: 1344,
  end: 1440,
  total: 1530,
};

export const sans = (size: number, color = FW, weight = 700): React.CSSProperties => ({
  fontFamily: SANS,
  fontWeight: weight,
  fontStretch: "112%",
  fontSize: size,
  lineHeight: 0.96,
  letterSpacing: size * 0.008,
  textTransform: "uppercase",
  color,
});
export const serif = (size: number, color = FW): React.CSSProperties => ({
  fontFamily: SERIF,
  fontStyle: "italic",
  fontWeight: 400,
  fontSize: size,
  lineHeight: 1.02,
  letterSpacing: -size * 0.01,
  color,
});
export const mono = (size: number, color = MUTE, ls = 0.16): React.CSSProperties => ({
  fontFamily: MONO,
  fontSize: size,
  letterSpacing: `${ls}em`,
  color,
  textTransform: "uppercase",
});

// ---------- helpers ----------
export const BlurDefs: React.FC = () => (
  <svg width="0" height="0" style={{ position: "absolute" }}>
    {[6, 14, 28, 50].map((s) => (
      <filter id={`mb${s}`} key={s} x="-50%" y="-10%" width="200%" height="120%">
        <feGaussianBlur stdDeviation={`${s} 0`} />
      </filter>
    ))}
  </svg>
);
export const mbFilter = (v: number) => {
  const a = Math.abs(v);
  if (a < 4) return undefined;
  const s = [6, 14, 28, 50].reduce((p, c) => (Math.abs(c - a * 0.5) < Math.abs(p - a * 0.5) ? c : p));
  return `url(#mb${s})`;
};
export const rise = (f: number, at: number, d = 40, len = 10): React.CSSProperties => ({
  transform: `translateY(${interpolate(f, [at, at + len], [d, 0], { ...C, easing: out })}px)`,
  opacity: interpolate(f, [at, at + len * 0.6], [0, 1], C),
});
// soft "focus pull" reveal, used for serif lines
export const focus = (f: number, at: number, len = 14): React.CSSProperties => ({
  opacity: interpolate(f, [at, at + len], [0, 1], C),
  filter: `blur(${interpolate(f, [at, at + len], [14, 0], { ...C, easing: out })}px)`,
  transform: `translateY(${interpolate(f, [at, at + len], [14, 0], { ...C, easing: out })}px)`,
});
export const pop = (f: number, at: number): React.CSSProperties => {
  const s = interpolate(f, [at, at + 4, at + 9], [0.5, 1.08, 1], { ...C, easing: out });
  return { transform: `scale(${s})`, opacity: f >= at ? 1 : 0 };
};
const fadeOut = (f: number, dur: number, len = 6) => interpolate(f, [dur - len, dur], [1, 0], C);

type Cam = { cx: number; cy: number; w: number };
export const camAt = (f: number, keys: [number, Cam][], ease = io): Cam => {
  const fs = keys.map((k) => k[0]);
  const g = (k: keyof Cam) => interpolate(f, fs, keys.map((x) => x[1][k]), { ...C, easing: ease });
  return { cx: g("cx"), cy: g("cy"), w: g("w") };
};
export const Page: React.FC<{ cam: Cam; children: React.ReactNode; style?: React.CSSProperties }> = ({ cam, children, style }) => {
  const s = W / cam.w;
  return (
    <AbsoluteFill style={{ overflow: "hidden", ...style }}>
      <div style={{ position: "absolute", width: W, height: H, transformOrigin: "0 0", transform: `translate(${W / 2 - cam.cx * s}px, ${H / 2 - cam.cy * s}px) scale(${s})` }}>
        {children}
      </div>
    </AbsoluteFill>
  );
};
export const Shot: React.FC<{ src: string }> = ({ src }) => <Img src={staticFile(src)} style={{ width: W, height: H, display: "block" }} />;
export const Clip: React.FC<{ src: string; from?: number }> = ({ src, from = 0 }) => (
  <OffthreadVideo src={staticFile(src)} startFrom={from} muted style={{ width: W, height: H, display: "block" }} />
);
export const Photo: React.FC<{ name: string; f: number; dur: number; from?: number; to?: number; dx?: number; grade?: string }> = ({ name, f, dur, from = 1.16, to = 1.05, dx = 0, grade }) => {
  const s = interpolate(f, [0, dur], [from, to], C);
  const x = interpolate(f, [0, dur], [0, dx], C);
  return (
    <AbsoluteFill style={{ transform: `scale(${s}) translateX(${x}px)` }}>
      <Img src={staticFile(`site/photos/${name}.webp`)} style={{ width: W, height: H, objectFit: "cover", filter: grade ?? "saturate(0.75) contrast(1.08) brightness(0.8)" }} />
    </AbsoluteFill>
  );
};

export const Logo: React.FC<{ size: number; parts?: number[]; color?: string }> = ({ size, parts = [1, 1, 1], color = NEON }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" style={{ overflow: "visible" }}>
    <g fill={color} stroke={color} strokeWidth={1.4} strokeLinejoin="round">
      {["M7 5.5H29L25 11.1H3Z", "M7 14.3H22L18 19.9H3Z", "M7 23.1H15L11 28.7H3Z"].map((d, i) => (
        <path key={i} d={d} style={{ transform: `translateX(${(1 - parts[i]) * 50}px)`, opacity: parts[i] > 0.02 ? 1 : 0 }} />
      ))}
    </g>
  </svg>
);
export const Tag: React.FC<{ children: React.ReactNode; color?: string; style?: React.CSSProperties; size?: number }> = ({ children, color = AQUA, style, size = 19 }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 14, ...mono(size, color), fontWeight: 600, ...style }}>
    <svg width="22" height="10" viewBox="0 0 22 10">
      <path d="M5 0H22L17 10H0Z" fill={color} />
    </svg>
    {children}
  </div>
);
const Lock: React.FC<{ size?: number; color?: string }> = ({ size = 20, color = DIM }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke={color} strokeWidth={1.6} strokeLinecap="round">
    <rect x="4" y="9" width="12" height="9" rx="2" />
    <path d="M7 9V6.5a3 3 0 0 1 6 0V9" />
  </svg>
);

// ---------- finishing layers ----------
export const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={W} height={H} style={{ position: "absolute", opacity: 0.09, mixBlendMode: "overlay" }}>
        <filter id="grainC">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 16} />
        </filter>
        <rect width={W} height={H} filter="url(#grainC)" />
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 52%, rgba(0,0,0,0.6) 100%)" }} />
    </AbsoluteFill>
  );
};
// aurora-coloured light leak, drifts across
export const Leak: React.FC<{ at: number; len: number; x0?: number; x1?: number; peak?: number }> = ({ at, len, x0 = -400, x1 = 1600, peak = 0.35 }) => {
  const f = useCurrentFrame();
  if (f < at || f > at + len) return null;
  const k = (f - at) / len;
  const o = Math.sin(k * Math.PI) * peak;
  const x = x0 + (x1 - x0) * k;
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", opacity: o, pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: x, top: -300, width: 1100, height: 1700, background: "radial-gradient(ellipse at center, rgba(61,255,192,0.9), rgba(0,255,173,0.25) 40%, rgba(0,0,0,0) 70%)", transform: "rotate(18deg)", filter: "blur(40px)" }} />
    </AbsoluteFill>
  );
};
export const Flash: React.FC<{ at: number; len?: number; color?: string; peak?: number }> = ({ at, len = 6, color = FW, peak = 0.85 }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [at, at + 1, at + len], [0, peak, 0], C);
  return <AbsoluteFill style={{ background: color, opacity: o, pointerEvents: "none" }} />;
};
// act I letterbox (2.39:1) that opens on the first downbeat of act II
const Letterbox: React.FC = () => {
  const f = useCurrentFrame();
  const h = interpolate(f, [S.bits - 8, S.bits + 6], [138, 0], { ...C, easing: io });
  if (h <= 0.5) return null;
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: h, background: "#000" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: h, background: "#000" }} />
    </>
  );
};
// tiny handheld weave for the photo shots
const weave = (f: number, amt = 1.6): React.CSSProperties => ({
  transform: `translate(${(random(`wx${Math.floor(f / 2)}`) - 0.5) * amt}px, ${(random(`wy${Math.floor(f / 2)}`) - 0.5) * amt}px)`,
});

export const Words: React.FC<{ text: string; at: number; per?: number; style: React.CSSProperties; mode?: "rise" | "focus" }> = ({ text, at, per = 3, style, mode = "rise" }) => {
  const f = useCurrentFrame();
  return (
    <div style={style}>
      {text.split(" ").map((w, i) => (
        <span key={i} style={{ display: "inline-block", marginRight: "0.26em", ...(mode === "rise" ? rise(f, at + i * per, 36) : focus(f, at + i * per, 12)) }}>
          {w}
        </span>
      ))}
    </div>
  );
};
export const Typed: React.FC<{ text: string; at: number; cps?: number; style: React.CSSProperties; caret?: boolean }> = ({ text, at, cps = 1.2, style, caret = true }) => {
  const f = useCurrentFrame();
  const n = Math.max(0, Math.floor((f - at) / cps));
  const done = n >= text.length;
  return (
    <div style={style}>
      {text.slice(0, n)}
      {caret && f >= at && <span style={{ color: AQUA, opacity: !done || Math.floor(f / 8) % 2 === 0 ? 1 : 0 }}>▍</span>}
    </div>
  );
};

// =====================================================================
// ACT I · THE COLD ROOM
// =====================================================================
const Slate: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#000", alignItems: "center", justifyContent: "center" }}>
      <Typed text="FROST/SPEC-001 · FILE 01 · 2026-01-14" at={1} cps={0.4} style={mono(20, DIM)} caret={false} />
      <div style={{ opacity: f > 0 ? 1 : 0 }} />
    </AbsoluteFill>
  );
};

const Five: React.FC = () => {
  const f = useCurrentFrame();
  const dur = S.room - S.five;
  return (
    <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [0, 10], [0, 1], C) }}>
      <AbsoluteFill style={weave(f)}>
        <Photo name="files" f={f} dur={dur} from={1.2} to={1.09} dx={-30} grade="saturate(0.55) contrast(1.12) brightness(0.7)" />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(5,8,7,0.92) 10%, rgba(5,8,7,0.2) 55%, rgba(5,8,7,0.4) 100%)" }} />
      <div style={{ position: "absolute", left: 150, bottom: 200 }}>
        <Tag style={{ marginBottom: 28, ...rise(f, 6, 16) }}>FILE 01 · THE COLD ROOM · CRYO-5 · EYES ONLY</Tag>
        <div style={{ ...serif(176), ...focus(f, 14, 18) }}>Five engineers.</div>
      </div>
    </AbsoluteFill>
  );
};

const Room: React.FC = () => {
  const f = useCurrentFrame();
  const dur = S.question - S.room;
  // sun elevation over Svalbard: below horizon all day in December
  const pts = Array.from({ length: 49 }, (_, i) => {
    const x = (i / 48) * 420;
    const elev = -31.5 + 18 * Math.sin((i / 48) * Math.PI);
    return [x, 70 - elev * 1.6] as const;
  });
  const draw = interpolate(f, [16, 60], [0, 1], { ...C, easing: io });
  const d = pts.slice(0, Math.max(2, Math.round(draw * pts.length))).map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={weave(f)}>
        <Photo name="station" f={f} dur={dur} from={1.12} to={1.04} dx={25} grade="saturate(0.6) contrast(1.1) brightness(0.72)" />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(5,8,7,0.85) 0%, rgba(5,8,7,0.15) 55%, rgba(5,8,7,0.55) 100%)" }} />
      {/* live-sky HUD, as on the site */}
      <div style={{ position: "absolute", right: 150, top: 190, width: 500, padding: "26px 30px", background: "rgba(11,17,15,0.72)", border: `1px solid ${LINE}`, borderRadius: 14, backdropFilter: "blur(6px)", ...rise(f, 4, 20) }}>
        <Tag size={16}>SKY OVER LONGYEARBYEN</Tag>
        <div style={{ ...mono(15, DIM, 0.1), marginTop: 10 }}>78°13′N 15°38′E</div>
        <div style={{ display: "flex", gap: 40, marginTop: 22 }}>
          <div>
            <div style={mono(14, DIM)}>SUN</div>
            <div style={{ ...sans(52, FW, 500), letterSpacing: 0 }}>{interpolate(f, [8, 30], [0, -31.5], C).toFixed(1).replace("-", "−")}°</div>
          </div>
          <div>
            <div style={mono(14, DIM)}>KP</div>
            <div style={{ ...sans(52, FW, 500), letterSpacing: 0 }}>{interpolate(f, [8, 30], [0, 0.33], C).toFixed(2)}</div>
          </div>
        </div>
        <svg width={440} height={150} style={{ marginTop: 16, overflow: "visible" }}>
          <line x1={0} y1={70} x2={420} y2={70} stroke={LINE} strokeWidth={2} />
          <text x={424} y={74} fill={DIM} fontFamily={MONO} fontSize={12}>
            0°
          </text>
          <path d={d} stroke={AQUA} strokeWidth={2.5} fill="none" />
        </svg>
        <div style={{ ...mono(13, MUTE, 0.06), textTransform: "none", marginTop: 4 }}>below the horizon since Oct 26 · back Feb 16</div>
      </div>
      <div style={{ position: "absolute", left: 150, bottom: 200 }}>
        <div style={{ ...serif(176), ...focus(f, 18, 18) }}>One unheated room.</div>
      </div>
    </AbsoluteFill>
  );
};

const Question: React.FC = () => {
  const f = useCurrentFrame();
  const dur = S.crypto - S.question;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ opacity: 0.35 }}>
        <Photo name="seaice" f={f} dur={dur} from={1.25} to={1.12} grade="grayscale(0.5) brightness(0.5) contrast(1.2)" />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(5,8,7,0.55), rgba(5,8,7,0.95) 75%)" }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", textAlign: "center" }}>
        <div style={{ ...mono(18, DIM), marginBottom: 40, ...rise(f, 2, 10) }}>02:00 · THE ROOM WITH THE BROKEN RADIATOR</div>
        <Words text="And a question nobody" at={8} per={4} mode="focus" style={serif(132)} />
        <Words text="wanted to say out loud." at={30} per={4} mode="focus" style={{ ...serif(132, ICE) }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Crypto: React.FC = () => {
  const f = useCurrentFrame();
  const dur = S.bits - S.crypto;
  const gone = f >= dur - 8; // snap to black before the downbeat
  return (
    <AbsoluteFill style={{ background: "#000", padding: "0 150px", justifyContent: "center" }}>
      {!gone && (
        <>
          <Typed text="When a sufficiently capable quantum machine comes online," at={2} cps={0.55} style={{ ...mono(26, MUTE, 0.04), textTransform: "none", marginBottom: 36 }} caret={f < 34} />
          <Words text="how long does the old" at={36} per={3} style={sans(112)} />
          <Words text="cryptography last?" at={48} per={4} style={sans(112, AQUA)} />
        </>
      )}
    </AbsoluteFill>
  );
};

// =====================================================================
// ACT II · THE THREAT  (infographics)
// =====================================================================
type Row = { name: string; sub: string; cl: number; q: number; kind: "shor" | "grover" | "pq"; at: number; solana?: boolean };
const ROWS: Row[] = [
  { name: "ECDSA · secp256k1", sub: "Bitcoin, Ethereum", cl: 128, q: 0, kind: "shor", at: 40 },
  { name: "Ed25519", sub: "Solana", cl: 128, q: 0, kind: "shor", at: 52, solana: true },
  { name: "RSA-2048", sub: "Legacy PKI", cl: 112, q: 0, kind: "shor", at: 64 },
  { name: "SHA-256 preimage", sub: "Hashes, addresses", cl: 256, q: 128, kind: "grover", at: 80 },
  { name: "AES-256", sub: "Symmetric encryption", cl: 256, q: 128, kind: "grover", at: 86 },
  { name: "ML-KEM-768", sub: "FIPS 203 · post-quantum", cl: 192, q: 192, kind: "pq", at: 96 },
];
const Bits: React.FC = () => {
  const f = useCurrentFrame();
  const dur = S.timeline - S.bits;
  const X0 = 760;
  const BW = 880;
  const px = BW / 256;
  const sc = interpolate(f, [0, dur], [1.0, 1.035], C);
  return (
    <AbsoluteFill style={{ background: BG, opacity: fadeOut(f, dur, 4) }}>
      <AbsoluteFill style={{ opacity: 0.18 }}>
        <Photo name="chip" f={f} dur={dur} from={1.15} to={1.08} grade="grayscale(0.6) blur(3px) brightness(0.6)" />
      </AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${sc})` }}>
        <div style={{ position: "absolute", left: 140, top: 100 }}>
          <Tag style={rise(f, 2, 14)}>WHAT SHOR'S ALGORITHM BREAKS</Tag>
          <div style={{ display: "flex", alignItems: "baseline", gap: 26, marginTop: 20 }}>
            <div style={{ ...sans(84), ...rise(f, 4, 30) }}>Bits of security</div>
            <div style={{ ...serif(64, AQUA), ...focus(f, 12) }}>after Q-Day</div>
          </div>
        </div>
        <div style={{ position: "absolute", right: 140, top: 150, display: "flex", gap: 34, ...mono(15, MUTE), ...rise(f, 8, 10) }}>
          <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ width: 26, height: 4, background: FAINT }} /> CLASSICAL ATTACKER
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ width: 26, height: 4, background: AQUA }} /> LARGE QUANTUM COMPUTER
          </span>
        </div>
        {/* axis */}
        <div style={{ position: "absolute", left: X0, top: 292, width: BW }}>
          {[0, 64, 128, 192, 256].map((v) => (
            <div key={v} style={{ position: "absolute", left: v * px, ...mono(13, DIM, 0.05), transform: "translateX(-50%)", opacity: interpolate(f, [6, 14], [0, 1], C) }}>
              {v}
            </div>
          ))}
        </div>
        {ROWS.map((r, i) => {
          const y = 330 + i * 112;
          const grow = interpolate(f, [8 + i * 3, 30 + i * 3], [0, r.cl], { ...C, easing: out });
          const hit = f >= r.at;
          const qv = interpolate(f, [r.at, r.at + 8], [r.cl, r.q], { ...C, easing: Easing.in(Easing.cubic) });
          const shown = hit ? qv : grow;
          const barColor = !hit ? FAINT : r.kind === "shor" ? CRIT : AQUA;
          const shake = hit && f < r.at + 5 && r.kind === "shor" ? (random(`b${i}${f}`) - 0.5) * 10 : 0;
          const num = Math.round(hit ? qv : grow);
          return (
            <div key={i} style={{ position: "absolute", left: 140, top: y, width: 1640, height: 100, ...rise(f, 4 + i * 2, 20) }}>
              {r.solana && hit && (
                <div style={{ position: "absolute", left: -24, right: -24, top: -6, bottom: 6, borderRadius: 12, background: "rgba(255,92,138,0.08)", border: `1.5px solid ${CRIT}`, opacity: interpolate(f, [r.at, r.at + 4], [0, 1], C) }} />
              )}
              <div style={{ position: "absolute", left: 0, top: 14 }}>
                <div style={{ fontFamily: MONO, fontSize: 30, color: FW, letterSpacing: 0.5 }}>{r.name}</div>
                <div style={{ fontFamily: SANS, fontSize: 22, color: r.solana ? FW : MUTE, marginTop: 6, fontWeight: r.solana ? 700 : 400 }}>{r.sub}</div>
              </div>
              <div style={{ position: "absolute", left: X0 - 140, top: 36, width: BW, height: 10, background: "rgba(210,232,224,0.06)", borderRadius: 5 }} />
              <div style={{ position: "absolute", left: X0 - 140, top: 36, width: r.cl * px * (grow / r.cl), height: 10, background: "rgba(210,232,224,0.12)", borderRadius: 5 }} />
              <div style={{ position: "absolute", left: X0 - 140 + shake, top: 36, width: Math.max(0, shown * px), height: 10, background: barColor, borderRadius: 5, boxShadow: hit && r.kind !== "shor" ? `0 0 16px ${AQUA}` : undefined }} />
              {hit && r.kind === "shor" && (
                <div style={{ position: "absolute", left: X0 - 140, top: 58, ...mono(16, CRIT, 0.14), fontWeight: 700, ...pop(f, r.at + 3) }}>BROKEN · SHOR</div>
              )}
              {hit && r.kind === "grover" && <div style={{ position: "absolute", left: X0 - 140, top: 58, ...mono(16, AQUA, 0.14), ...rise(f, r.at + 2, 8) }}>GROVER HALVES IT</div>}
              {hit && r.kind === "pq" && <div style={{ position: "absolute", left: X0 - 140, top: 58, ...mono(16, NEON, 0.14), fontWeight: 700, ...pop(f, r.at + 2) }}>HOLDS</div>}
              <div style={{ position: "absolute", right: 0, top: 8, display: "flex", alignItems: "baseline", gap: 8 }}>
                <span style={{ ...sans(56, hit && r.kind === "shor" ? CRIT : FW, 500), letterSpacing: 0 }}>{num}</span>
                <span style={mono(18, DIM, 0.05)}>/ {r.cl}</span>
              </div>
              {r.solana && hit && (
                <div style={{ position: "absolute", left: 330, top: 22, ...pop(f, r.at + 6) }}>
                  <div style={{ background: CRIT, color: BG, padding: "8px 16px", borderRadius: 8, ...sans(22, BG, 800), transform: "rotate(-3deg)" }}>that's solana</div>
                </div>
              )}
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 140, bottom: 52, ...mono(14, DIM, 0.06), textTransform: "none", opacity: interpolate(f, [100, 110], [0, 1], C) }}>
          Generic attack cost in bits. Shor breaks elliptic curves and RSA outright; Grover halves symmetric and hash security. No date is implied.
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Timeline: React.FC = () => {
  const f = useCurrentFrame();
  const dur = S.real - S.timeline;
  const Y = 660;
  const line = interpolate(f, [0, 24], [0, 1], { ...C, easing: io });
  const nodes = [
    { x: 300, at: 8, year: "AUG 2024", txt: "NIST publishes the first post-quantum standards. FIPS 203–205.", c: AQUA },
    { x: 820, at: 26, year: "2030", txt: "Draft: deprecate quantum-vulnerable algorithms. NIST IR 8547.", c: AQUA },
    { x: 1240, at: 44, year: "2035", txt: "Draft: disallow them.", c: AQUA },
    { x: 1640, at: 62, year: "Q-DAY", txt: "Nobody knows the date.", c: CRIT },
  ];
  const q = f >= 62 ? `20${Math.floor(random(`q${Math.floor(f / 2)}`) * 90 + 10)}` : "20??";
  const camx = interpolate(f, [0, dur], [0, -60], C);
  return (
    <AbsoluteFill style={{ background: BG, opacity: fadeOut(f, dur, 3) }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 80% 60%, rgba(255,92,138,0.06), rgba(0,0,0,0) 55%)" }} />
      <AbsoluteFill style={{ transform: `translateX(${camx}px)` }}>
        <div style={{ position: "absolute", left: 160, top: 120 }}>
          <Tag style={rise(f, 0, 14)}>THE CLOCK THAT ALREADY STARTED</Tag>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 34, marginTop: 22, ...rise(f, 70, 30) }}>
            <div style={{ ...sans(190, AQUA, 600), letterSpacing: 0 }}>&lt; 1M</div>
            <div style={{ paddingBottom: 22 }}>
              <div style={serif(52)}>qubits to break RSA-2048</div>
              <div style={{ ...mono(15, DIM, 0.06), textTransform: "none", marginTop: 8 }}>in under a week · estimate, Gidney, May 2025 · arXiv 2505.15917</div>
            </div>
          </div>
        </div>
        <div style={{ position: "absolute", left: 160, top: Y, width: 1640 * line, height: 2, background: `linear-gradient(90deg, ${AQUA}, ${AQUA} 80%, ${CRIT})` }} />
        {nodes.map((n, i) => (
          <div key={i}>
            <div style={{ position: "absolute", left: n.x - 9, top: Y - 8, width: 18, height: 18, borderRadius: 9, background: BG, border: `3px solid ${n.c}`, boxShadow: `0 0 18px ${n.c}`, ...pop(f, n.at) }} />
            <div style={{ position: "absolute", left: n.x - 9, top: Y - 128, ...rise(f, n.at + 2, 24) }}>
              <div style={{ ...sans(76, i === 3 ? CRIT : FW, 600), letterSpacing: 0 }}>{i === 3 ? `Q-DAY` : n.year}</div>
            </div>
            <div style={{ position: "absolute", left: n.x - 9, top: Y + 36, width: 380, ...rise(f, n.at + 5, 16) }}>
              {i === 3 && <div style={{ ...mono(26, CRIT, 0.1), marginBottom: 8 }}>{q}</div>}
              <div style={{ fontFamily: SANS, fontSize: 24, color: MUTE, lineHeight: 1.35 }}>{n.txt}</div>
            </div>
          </div>
        ))}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Real: React.FC = () => {
  const f = useCurrentFrame();
  const flip = 50; // "its date is not." lands on the next downbeat
  return (
    <AbsoluteFill style={{ background: BG }}>
      <AbsoluteFill style={{ opacity: 0.55 }}>
        <Page cam={{ cx: 960, cy: 330, w: interpolate(f, [0, 97], [820, 740], C) }}>
          <Clip src="site/clips/hero.mp4" from={20} />
        </Page>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(5,8,7,1) 15%, rgba(5,8,7,0.3) 100%)" }} />
      {f < flip ? (
        <AbsoluteFill style={{ padding: "0 110px", justifyContent: "center" }}>
          <div style={{ ...sans(214, FW, 800), transform: `translateX(${interpolate(f, [0, 6], [500, 0], { ...C, easing: out })}px)`, filter: mbFilter(interpolate(f, [0, 6], [120, 0], C)) }}>The quantum</div>
          <div style={{ ...sans(214, FW, 800), transform: `translateX(${interpolate(f, [14, 20], [-500, 0], { ...C, easing: out })}px)`, opacity: f >= 14 ? 1 : 0, filter: mbFilter(interpolate(f, [14, 20], [120, 0], C)) }}>threat is real.</div>
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <div style={{ ...serif(300, AQUA), transform: `scale(${interpolate(f, [flip, 97], [1.06, 1], C)})`, textShadow: "0 0 60px rgba(61,255,192,0.35)" }}>Its date is not.</div>
        </AbsoluteFill>
      )}
      <Flash at={flip} len={6} color={AQUA} peak={0.4} />
    </AbsoluteFill>
  );
};

// =====================================================================
// ACT III · THE DESIGN
// =====================================================================
const Quote: React.FC = () => {
  const f = useCurrentFrame();
  const dur = S.crew - S.quote;
  const p2 = 68;
  return (
    <AbsoluteFill style={{ background: BG }}>
      {f < p2 ? (
        <>
          <AbsoluteFill style={{ opacity: 0.22, filter: "blur(2px)" }}>
            <Page cam={camAt(f, [[0, { cx: 960, cy: 640, w: 1300 }], [p2, { cx: 960, cy: 700, w: 1200 }]], Easing.linear)}>
              <Shot src="site/hi/memo.png" />
            </Page>
          </AbsoluteFill>
          <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(5,8,7,0.6), rgba(5,8,7,0.97) 70%)" }} />
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", textAlign: "center", padding: "0 160px" }}>
            <Words text="“We make the attack" at={4} per={4} mode="focus" style={serif(150)} />
            <Words text="too cold to finish.”" at={20} per={4} mode="focus" style={serif(150, AQUA)} />
            <div style={{ ...mono(20, MUTE), marginTop: 44, ...rise(f, 40, 10) }}>NÉVÉ · FILE 01 · THE COLD ROOM</div>
          </AbsoluteFill>
        </>
      ) : (
        <>
          <Photo name="seaice" f={f - p2} dur={dur - p2} from={1.08} to={1.0} dx={-40} grade="saturate(0.7) brightness(0.7) contrast(1.1)" />
          <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(5,8,7,0.9) 0%, rgba(5,8,7,0.3) 70%)" }} />
          <div style={{ position: "absolute", left: 150, top: 330 }}>
            <Words text="The attack does not fail." at={p2 + 2} per={3} style={sans(92)} />
            <Words text="It freezes, mid-circuit," at={p2 + 20} per={3} style={{ ...sans(92, AQUA), marginTop: 8 }} />
            <div style={{ ...serif(84, ICE), marginTop: 26, ...focus(f, p2 + 38) }}>like a wave caught in ice.</div>
          </div>
        </>
      )}
      <Flash at={p2} len={4} peak={0.25} />
    </AbsoluteFill>
  );
};

const CREW: [string, string, string, string][] = [
  ["RIME", "L5", "Protocol lead. The final word on anything irreversible.", "observatory"],
  ["NÉVÉ", "L1", "The lattice shell. The wall with no curve to climb.", "radome"],
  ["FIRN", "L3 · L0", "The ice chain and the ledger.", "chain"],
  ["HOARFROST", "L2", "The coherence field. The cold itself.", "cryostat"],
  ["SERAC", "L4", "Watch and response. Holds the whiteout lever.", "whiteout"],
];
const Crew: React.FC = () => {
  const f = useCurrentFrame();
  const len = 21;
  const i = Math.min(4, Math.floor(f / len));
  const lf = f - i * len;
  const [name, layer, role, img] = CREW[i];
  return (
    <AbsoluteFill style={{ background: BG }}>
      <Photo name={img} f={lf} dur={len} from={1.12} to={1.05} dx={i % 2 ? 30 : -30} grade="saturate(0.6) brightness(0.62) contrast(1.15)" />
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(5,8,7,0.92) 0%, rgba(5,8,7,0.55) 55%, rgba(5,8,7,0.2) 100%)" }} />
      <div style={{ position: "absolute", left: 150, top: 120, display: "flex", gap: 30, ...mono(18, MUTE) }}>
        <span style={{ color: AQUA }}>THE FIVE</span>
        <span>CALLSIGN 0{i + 1} / 05</span>
      </div>
      <div style={{ position: "absolute", left: 140, top: 330 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
          <div style={{ ...sans(name.length > 6 ? 210 : 250, FW, 800), transform: `translateX(${interpolate(lf, [0, 5], [120, 0], { ...C, easing: out })}px)`, filter: mbFilter(interpolate(lf, [0, 5], [80, 0], C)) }}>{name}</div>
          <div style={{ border: `2px solid ${AQUA}`, color: AQUA, borderRadius: 10, padding: "10px 18px", ...mono(30, AQUA, 0.06), fontWeight: 700, ...pop(lf, 3) }}>{layer}</div>
        </div>
        <div style={{ ...serif(62, ICE), marginTop: 26, maxWidth: 1300, ...focus(lf, 4, 8) }}>{role}</div>
      </div>
      <div style={{ position: "absolute", left: 150, bottom: 110, ...mono(16, DIM) }}>REAL NAMES STAY IN THIS ROOM.</div>
      <div style={{ position: "absolute", right: 150, bottom: 108, display: "flex", gap: 10 }}>
        {CREW.map((_, k) => (
          <div key={k} style={{ width: 46, height: 4, background: k <= i ? AQUA : "rgba(210,232,224,0.15)" }} />
        ))}
      </div>
      <Flash at={i * len} len={3} peak={0.3} />
    </AbsoluteFill>
  );
};

const LAYERS: [string, string, string][] = [
  ["L0", "Permafrost Ledger", "ONLINE"],
  ["L1", "Cryo-Lattice Shell", "ONLINE"],
  ["L2", "Coherence Freeze", "ARMED"],
  ["L3", "Ice Chain", "ONLINE"],
  ["L4", "Whiteout", "ARMED"],
  ["L5", "Absolute Zero", "STANDBY"],
];
const stColor = (s: string) => (s === "ONLINE" ? AQUA : s === "ARMED" ? NEON : ALERT);
const Stack: React.FC = () => {
  const f = useCurrentFrame();
  const dur = S.field - S.stack;
  if (f < 30) {
    const parts = [0, 2, 4].map((d) => interpolate(f, [d, d + 7], [0, 1], { ...C, easing: out }));
    const sh = f < 6 ? (random(`st${f}`) - 0.5) * 26 : 0;
    return (
      <AbsoluteFill style={{ background: BG, alignItems: "center", justifyContent: "center", transform: `translate(${sh}px, ${-sh * 0.5}px)` }}>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(61,255,192,0.16), rgba(0,0,0,0) 55%)" }} />
        <div style={{ display: "flex", alignItems: "center", gap: 44, transform: `scale(${interpolate(f, [0, 30], [1.12, 1], { ...C, easing: out })})` }}>
          <Logo size={210} parts={parts} />
          <div style={{ ...sans(260, FW, 800), letterSpacing: 22 }}>Frost</div>
        </div>
        <div style={{ ...mono(22, MUTE), marginTop: 30, ...rise(f, 8, 10) }}>PROTOCOL · SPEC-001 · REV 4.1</div>
        <Flash at={0} len={7} peak={0.95} />
      </AbsoluteFill>
    );
  }
  const lf = f - 30;
  const cx = 1160;
  const a = 280;
  const b = 92;
  const t = 16;
  const gap = 96;
  const baseY = 880;
  return (
    <AbsoluteFill style={{ background: BG }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 70% 60%, rgba(61,255,192,0.10), rgba(0,0,0,0) 55%)" }} />
      <div style={{ position: "absolute", left: 140, top: 210 }}>
        <Tag style={rise(lf, 0, 12)}>ARCHITECTURE · L0 → L5</Tag>
        <div style={{ ...sans(120), marginTop: 24, ...rise(lf, 2, 30) }}>Six layers.</div>
        <div style={{ ...serif(110, AQUA), ...focus(lf, 10) }}>One doctrine.</div>
        <div style={{ ...mono(19, MUTE, 0.08), textTransform: "none", marginTop: 40, maxWidth: 560, lineHeight: 1.6, ...rise(lf, 70, 10) }}>
          A quantum attack is not repelled. It is frozen where it stands and written into permafrost.
        </div>
      </div>
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        {LAYERS.map((L, i) => {
          const at = 4 + i * 10;
          const drop = interpolate(lf, [at, at + 9], [-260, 0], { ...C, easing: Easing.bezier(0.2, 1.3, 0.4, 1) });
          const op = interpolate(lf, [at, at + 3], [0, 1], C);
          const y = baseY - i * gap + drop;
          const c = stColor(L[2]);
          const top = `${cx - a},${y} ${cx},${y - b} ${cx + a},${y} ${cx},${y + b}`;
          const left = `${cx - a},${y} ${cx},${y + b} ${cx},${y + b + t} ${cx - a},${y + t}`;
          const right = `${cx + a},${y} ${cx},${y + b} ${cx},${y + b + t} ${cx + a},${y + t}`;
          const glow = i === 5 ? 0.5 + 0.5 * Math.sin(lf / 4) : 0;
          return (
            <g key={i} opacity={op}>
              <polygon points={left} fill="#0a1512" stroke={c} strokeOpacity={0.4} />
              <polygon points={right} fill="#07100d" stroke={c} strokeOpacity={0.4} />
              <polygon points={top} fill={`rgba(61,255,192,${0.05 + i * 0.015})`} stroke={c} strokeWidth={1.6} style={{ filter: glow ? `drop-shadow(0 0 ${14 * glow}px ${ALERT})` : undefined }} />
              <line x1={cx + a + 20} y1={y} x2={cx + a + 70} y2={y} stroke={c} strokeOpacity={0.5} />
              <text x={cx + a + 84} y={y - 4} fill={c} fontFamily={MONO} fontSize={18} letterSpacing={2}>
                {L[0]} · {L[2]}
              </text>
              <text x={cx + a + 84} y={y + 26} fill={FW} fontFamily={SANS} fontWeight={700} fontSize={24} style={{ fontStretch: "112%", textTransform: "uppercase" } as React.CSSProperties}>
                {L[1].toUpperCase()}
              </text>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

const Field: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: BG }}>
      <Page cam={camAt(f, [[0, { cx: 1000, cy: 560, w: 1500 }], [39, { cx: 1050, cy: 560, w: 1380 }]], Easing.linear)}>
        <Clip src="site/clips/command.mp4" from={20} />
      </Page>
      <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(5,8,7,0.95) 12%, rgba(5,8,7,0) 55%)" }} />
      <div style={{ position: "absolute", left: 140, bottom: 110 }}>
        <Tag style={{ marginBottom: 18 }}>COMMAND CENTER · LIVE</Tag>
        <div style={sans(96)}>Every probe,</div>
        <div style={sans(96, AQUA)}>frozen in place.</div>
      </div>
      <Flash at={0} len={3} peak={0.3} />
    </AbsoluteFill>
  );
};

const FILES: [string, string][] = [
  ["MEMO", "The Cold Room"],
  ["INCIDENT REPORT", "Incident 0001: The First Probe"],
  ["SPECIFICATION", "L1 Cryo-Lattice Shell"],
];
const Archive: React.FC = () => {
  const f = useCurrentFrame();
  const opens = [0, 35, 53]; // on the score hits
  const tonight = 61;
  return (
    <AbsoluteFill style={{ background: BG }}>
      <div style={{ position: "absolute", left: 120, top: 110, display: "flex", alignItems: "flex-end", gap: 40 }}>
        <div>
          <Tag style={{ marginBottom: 20 }}>THE ARCHIVE · DEC 1 → DEC 12 · 00:00 UTC</Tag>
          <div style={sans(104)}>Twelve files.</div>
        </div>
        <div style={{ ...serif(104, AQUA), paddingBottom: 2 }}>One a night.</div>
      </div>
      <div style={{ position: "absolute", left: 120, top: 400, width: 1680, display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 20 }}>
        {Array.from({ length: 12 }, (_, i) => {
          const open = i < 3 && f >= opens[i];
          const isT = i === 3 && f >= tonight;
          const pulse = isT ? 0.5 + 0.5 * Math.sin((f - tonight) / 2) : 0;
          const lit = open ? interpolate(f, [opens[i], opens[i] + 6], [1, 0], C) : 0;
          return (
            <div
              key={i}
              style={{
                height: 240,
                borderRadius: 14,
                padding: "20px 20px",
                background: open ? `rgba(61,255,192,${0.08 + lit * 0.4})` : PANEL,
                border: `1.5px solid ${open ? AQUA : isT ? ALERT : LINE}`,
                boxShadow: isT ? `0 0 ${24 * pulse}px ${ALERT}` : open ? `0 0 ${30 * lit}px ${AQUA}` : undefined,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                ...rise(f, i * 1.2, 14, 8),
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ ...sans(44, open ? FW : isT ? ALERT : FAINT, 500), letterSpacing: 0 }}>{String(i + 1).padStart(2, "0")}</span>
                <span style={mono(14, DIM, 0.08)}>DEC {i + 1}</span>
              </div>
              {open ? (
                <div>
                  <div style={mono(13, AQUA, 0.1)}>{FILES[i][0]}</div>
                  <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 24, color: FW, marginTop: 8, lineHeight: 1.15 }}>{FILES[i][1]}</div>
                </div>
              ) : isT ? (
                <div style={{ ...mono(15, ALERT, 0.1), lineHeight: 1.5 }}>
                  OPENS
                  <br />
                  TONIGHT · 00:00
                </div>
              ) : (
                <div style={{ display: "flex", alignItems: "center", gap: 10, ...mono(14, FAINT, 0.12) }}>
                  <Lock size={18} color={FAINT} /> SEALED
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", right: 120, top: 180, textAlign: "right" }}>
        <div style={{ ...sans(130, FW, 500), letterSpacing: 0 }}>
          0{f >= opens[2] ? 3 : f >= opens[1] ? 2 : 1}
          <span style={{ color: FAINT }}>/12</span>
        </div>
        <div style={mono(16, DIM)}>DECLASSIFIED</div>
      </div>
    </AbsoluteFill>
  );
};

const TIERS: [string, string][] = [
  ["CRYO-1", "any"],
  ["CRYO-2", "≥ 1"],
  ["CRYO-3", "≥ 100K"],
  ["CRYO-4", "≥ 1M"],
  ["CRYO-5", "≥ 10M"],
];
const Clear: React.FC = () => {
  const f = useCurrentFrame();
  if (f < 19) {
    const s = interpolate(f, [0, 7], [1.3, 1], { ...C, easing: out });
    const sh = f < 6 ? (random(`c${f}`) - 0.5) * 22 : 0;
    return (
      <AbsoluteFill style={{ background: BG, transform: `scale(${s}) translate(${sh}px, ${sh * 0.4}px)` }}>
        <Page cam={{ cx: 1233, cy: 357, w: interpolate(f, [0, 19], [820, 780], C) }}>
          <Shot src="site/hi/clearance.png" />
        </Page>
        <Flash at={0} len={6} peak={0.9} />
      </AbsoluteFill>
    );
  }
  const lf = f - 19;
  const lvl = Math.max(0, Math.min(5, Math.floor(lf / 6) + 1));
  const X = 760;
  const stepW = 205;
  return (
    <AbsoluteFill style={{ background: BG }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 75% 100%, rgba(61,255,192,0.14), rgba(0,0,0,0) 60%)" }} />
      <div style={{ position: "absolute", left: 130, top: 130 }}>
        <Tag style={{ marginBottom: 22 }}>CLEARANCE · YOUR X HANDLE IS THE CARD</Tag>
        <div style={sans(100)}>Issued,</div>
        <div style={sans(100)}>not bought.</div>
        <div style={{ ...serif(84, AQUA), marginTop: 14, ...focus(lf, 4, 10) }}>Hold $FROST. Go deeper.</div>
      </div>
      {TIERS.map(([n, req], k) => {
        const on = k < lvl;
        const h = 110 + k * 120;
        const x = X + k * (stepW + 14);
        return (
          <div key={k} style={{ position: "absolute", left: x, bottom: 150, width: stepW }}>
            <div style={{ ...sans(34, on ? FW : FAINT, 700), marginBottom: 8 }}>{n}</div>
            <div style={{ ...mono(20, on ? AQUA : FAINT, 0.06), marginBottom: 14 }}>{req}</div>
            <div style={{ height: h, borderRadius: "10px 10px 0 0", background: on ? `linear-gradient(180deg, ${AQUA}, rgba(61,255,192,0.15))` : "rgba(210,232,224,0.06)", border: `1px solid ${on ? AQUA : LINE}`, boxShadow: on && k === lvl - 1 ? `0 0 40px ${AQUA}` : undefined }} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 130, bottom: 70, right: 130, height: 1, background: LINE }} />
      <div style={{ position: "absolute", left: 130, bottom: 34, ...mono(15, DIM, 0.08) }}>YOUR $FROST BALANCE SETS THE LEVEL · READ-ONLY · LEVELS ABOVE CRYO-1 UNLOCK AT LAUNCH</div>
    </AbsoluteFill>
  );
};

// =====================================================================
// ACT IV · ABSOLUTE ZERO
// =====================================================================
const ZONES = ["UTC+14", "+13", "+12", "+11", "+10", "+9", "+8", "+7", "+6", "+5", "+4", "+3", "+2", "+1", "0", "−1", "−3", "−5", "−8", "−10", "−12"];
const Breath: React.FC = () => {
  const f = useCurrentFrame();
  const lit = Math.floor(interpolate(f, [8, 34], [0, 21], C));
  return (
    <AbsoluteFill style={{ background: "#000", alignItems: "center", justifyContent: "center" }}>
      <Typed text="00:00 · 1 JANUARY · YOUR TIME" at={2} cps={0.5} style={mono(26, FW, 0.2)} caret={false} />
      <div style={{ display: "flex", gap: 26, marginTop: 50 }}>
        {ZONES.map((z, i) => (
          <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
            <div style={{ width: 10, height: 10, borderRadius: 5, background: i < lit ? AQUA : "rgba(210,232,224,0.18)", boxShadow: i < lit ? `0 0 12px ${AQUA}` : undefined }} />
            <div style={mono(11, i < lit ? MUTE : FAINT, 0.02)}>{z}</div>
          </div>
        ))}
      </div>
      <div style={{ ...mono(14, DIM, 0.12), marginTop: 30, opacity: interpolate(f, [10, 16], [0, 1], C) }}>MIDNIGHT WAVE · KIRITIMATI FIRST · ONE TIME ZONE AT A TIME</div>
    </AbsoluteFill>
  );
};

const Zero: React.FC = () => {
  const f = useCurrentFrame();
  const dur = S.end - S.zero;
  const cam = camAt(f, [[0, { cx: 960, cy: 470, w: 980 }], [12, { cx: 960, cy: 470, w: 1440 }], [dur, { cx: 960, cy: 480, w: 1560 }]], out);
  const sh = f < 8 ? (random(`z${f}`) - 0.5) * 34 : 0;
  return (
    <AbsoluteFill style={{ transform: `translate(${sh}px, ${sh * 0.6}px)`, opacity: fadeOut(f, dur, 8) }}>
      <Page cam={cam}>
        <Shot src="site/hi/zero.png" />
      </Page>
      <Flash at={0} len={10} peak={1} />
    </AbsoluteFill>
  );
};

const End: React.FC = () => {
  const f = useCurrentFrame();
  const parts = [0, 3, 6].map((d) => interpolate(f, [d + 4, d + 14], [0, 1], { ...C, easing: out }));
  return (
    <AbsoluteFill style={{ background: BG, alignItems: "center", justifyContent: "center" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 120%, rgba(61,255,192,0.18), rgba(0,0,0,0) 55%)" }} />
      <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
        <Logo size={140} parts={parts} />
        <div style={{ ...sans(170, FW, 800), letterSpacing: 16, ...rise(f, 10, 24) }}>Frost</div>
      </div>
      <div style={{ ...serif(64, ICE), marginTop: 30, ...focus(f, 18) }}>Twelve files. One a night. Then the freeze.</div>
      <div style={{ display: "flex", gap: 16, marginTop: 46, ...rise(f, 26, 16) }}>
        {["$FROST", "CA · soon", "@Frostlzero"].map((t, i) => (
          <div key={i} style={{ border: `1px solid ${i === 2 ? AQUA : LINE}`, background: i === 2 ? AQUA : PANEL, color: i === 2 ? BG : FW, borderRadius: 12, padding: "15px 28px", fontFamily: SANS, fontWeight: 700, fontSize: 30 }}>
            {t}
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", bottom: 56, ...mono(16, FAINT, 0.08), textTransform: "none", opacity: interpolate(f, [34, 42], [0, 1], C) }}>
        A story, not a security product. The cryptography in the Academy is real.
      </div>
    </AbsoluteFill>
  );
};

// ---------- sound design over the score ----------
const sfx: [number, string, number][] = [
  [S.slate + 1, "type", 0.25],
  [S.five + 2, "paper", 0.5],
  [S.room + 6, "data", 0.18],
  [S.question + 4, "ice", 0.25],
  [S.crypto + 2, "type", 0.4],
  [S.bits - 10, "reverse", 0.55],
  [S.bits, "subdrop", 0.5],
  [S.bits + 8, "data", 0.25],
  [S.bits + 40, "stamp", 0.65],
  [S.bits + 52, "stamp", 0.75],
  [S.bits + 64, "stamp", 0.65],
  [S.bits + 80, "lvl", 0.3],
  [S.bits + 96, "lock", 0.45],
  [S.timeline, "swipe", 0.45],
  [S.timeline + 8, "pop", 0.4],
  [S.timeline + 26, "pop", 0.4],
  [S.timeline + 44, "pop", 0.4],
  [S.timeline + 62, "glitch", 0.45],
  [S.timeline + 70, "hit", 0.35],
  [S.real, "whoosh", 0.45],
  [S.real + 14, "whoosh", 0.45],
  [S.real + 50, "impact", 0.6],
  [S.quote, "ice", 0.45],
  [S.quote + 68, "whoosh", 0.3],
  [S.crew, "hit", 0.35],
  [S.crew + 21, "hit", 0.35],
  [S.crew + 42, "hit", 0.35],
  [S.crew + 63, "hit", 0.35],
  [S.crew + 84, "hit", 0.35],
  [S.stack, "braam", 0.75],
  [S.stack, "subdrop", 0.5],
  [S.stack + 34, "lock", 0.25],
  [S.stack + 44, "lock", 0.25],
  [S.stack + 54, "lock", 0.25],
  [S.stack + 64, "lock", 0.25],
  [S.stack + 74, "lock", 0.25],
  [S.stack + 84, "lock", 0.3],
  [S.field, "swipe", 0.4],
  [S.field + 4, "data", 0.25],
  [S.archive, "click", 0.55],
  [S.archive + 35, "click", 0.55],
  [S.archive + 53, "click", 0.55],
  [S.archive + 61, "alarm", 0.2],
  [S.clear, "impact", 0.6],
  [S.clear + 19, "lvl", 0.35],
  [S.clear + 25, "lvl", 0.4],
  [S.clear + 31, "lvl", 0.45],
  [S.clear + 37, "lvl", 0.5],
  [S.clear + 43, "lvl", 0.55],
  [S.breath - 8, "reverse", 0.5],
  [S.breath + 2, "type", 0.35],
  [S.zero - 15, "reverse", 0.7],
  [S.zero, "impact", 0.95],
  [S.zero, "subdrop", 0.8],
  [S.zero + 2, "ice", 0.55],
  [S.end + 6, "click", 0.3],
];

export const FrostCut: React.FC = () => (
  <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
    <BlurDefs />
    <Sequence from={S.slate} durationInFrames={S.five - S.slate}>
      <Slate />
    </Sequence>
    <Sequence from={S.five} durationInFrames={S.room - S.five}>
      <Five />
    </Sequence>
    <Sequence from={S.room} durationInFrames={S.question - S.room}>
      <Room />
    </Sequence>
    <Sequence from={S.question} durationInFrames={S.crypto - S.question}>
      <Question />
    </Sequence>
    <Sequence from={S.crypto} durationInFrames={S.bits - S.crypto}>
      <Crypto />
    </Sequence>
    <Sequence from={S.bits} durationInFrames={S.timeline - S.bits}>
      <Bits />
    </Sequence>
    <Sequence from={S.timeline} durationInFrames={S.real - S.timeline}>
      <Timeline />
    </Sequence>
    <Sequence from={S.real} durationInFrames={S.quote - S.real}>
      <Real />
    </Sequence>
    <Sequence from={S.quote} durationInFrames={S.crew - S.quote}>
      <Quote />
    </Sequence>
    <Sequence from={S.crew} durationInFrames={S.stack - S.crew}>
      <Crew />
    </Sequence>
    <Sequence from={S.stack} durationInFrames={S.field - S.stack}>
      <Stack />
    </Sequence>
    <Sequence from={S.field} durationInFrames={S.archive - S.field}>
      <Field />
    </Sequence>
    <Sequence from={S.archive} durationInFrames={S.clear - S.archive}>
      <Archive />
    </Sequence>
    <Sequence from={S.clear} durationInFrames={S.breath - S.clear}>
      <Clear />
    </Sequence>
    <Sequence from={S.breath} durationInFrames={S.zero - S.breath}>
      <Breath />
    </Sequence>
    <Sequence from={S.zero} durationInFrames={S.end - S.zero}>
      <Zero />
    </Sequence>
    <Sequence from={S.end}>
      <End />
    </Sequence>

    <Leak at={S.five + 40} len={60} />
    <Leak at={S.room + 60} len={50} x0={1400} x1={-300} peak={0.25} />
    <Leak at={S.quote + 60} len={30} peak={0.3} />
    <Leak at={S.end} len={60} x0={1500} x1={200} peak={0.2} />
    <Letterbox />
    <Grain />

    <Audio src={staticFile("audio/score_edit.wav")} volume={(x) => interpolate(x, [0, 3, S.total - 20, S.total], [0, 0.9, 0.9, 0], C)} />
    <Audio src={staticFile("audio/wind.mp3")} volume={(x) => interpolate(x, [0, 20, 330, 420], [0, 0.3, 0.3, 0], C)} />
    <Sequence from={S.end - 10}>
      <Audio src={staticFile("audio/wind.mp3")} volume={(x) => interpolate(x, [0, 30, 90, 100], [0, 0.22, 0.22, 0], C)} />
    </Sequence>
    {sfx.map(([at, file, vol], i) => (
      <Sequence key={i} from={at}>
        <Audio src={staticFile(`audio/${file}.mp3`)} volume={vol} />
      </Sequence>
    ))}
  </AbsoluteFill>
);

export const FrostCutComposition = () => <Composition id="FrostCut" component={FrostCut} durationInFrames={S.total} fps={30} width={W} height={H} />;
