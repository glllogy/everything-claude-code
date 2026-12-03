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

// ---------- fonts: the site's own (Saira variable + Azeret Mono) ----------
const SANS = "SiteSaira";
const MONO = "SiteAzeret";
if (typeof document !== "undefined") {
  const h = delayRender("site-fonts");
  const a = new FontFace(SANS, `url(${staticFile("fonts/site-saira.woff2")})`, { weight: "100 900", stretch: "50% 125%" });
  const b = new FontFace(MONO, `url(${staticFile("fonts/site-azeret.woff2")})`, { weight: "100 900" });
  document.fonts.add(a);
  document.fonts.add(b);
  Promise.all([a.load(), b.load()]).then(() => continueRender(h));
}

// ---------- the site's palette ----------
const BG = "#050807";
const PANEL = "#0b110f";
const AQUA = "#3dffc0";
const NEON = "#00ffad";
const FROSTW = "#f2f7f5";
const MUTE = "#98a49f";
const DIM = "#6f7b76";
const CRIT = "#ff5c8a";
const ALERT = "#f2b45a";
const LINE = "rgba(210,232,224,0.10)";

const W = 1920;
const H = 1080;
const FPS = 30;
const C = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const out = Easing.bezier(0.16, 1, 0.3, 1);
const io = Easing.bezier(0.65, 0, 0.35, 1);

// timeline (120 bpm, 15f per beat). music: silence 17.4–18.8s, drop 18.8s, second hit 26s
const T = {
  open: 0,
  threat: 75,
  layers: 150,
  command: 255,
  term: 345,
  archive: 420,
  handle: 522,
  card: 564,
  commit: 660,
  zero: 780,
  end: 855,
  total: 930,
};

const head = (size: number, color = FROSTW): React.CSSProperties => ({
  fontFamily: SANS,
  fontWeight: 700,
  fontStretch: "112%",
  fontSize: size,
  lineHeight: 0.98,
  letterSpacing: size * 0.01,
  textTransform: "uppercase",
  color,
});
const mono = (size: number, color = MUTE, ls = 0.18): React.CSSProperties => ({
  fontFamily: MONO,
  fontSize: size,
  letterSpacing: `${ls}em`,
  color,
  textTransform: "uppercase",
});

// ---------- motion blur ----------
const BlurDefs: React.FC = () => (
  <svg width="0" height="0" style={{ position: "absolute" }}>
    {[6, 14, 28, 50, 80].map((s) => (
      <filter id={`mb${s}`} key={s} x="-50%" y="-10%" width="200%" height="120%">
        <feGaussianBlur stdDeviation={`${s} 0`} />
      </filter>
    ))}
  </svg>
);
const mbFilter = (v: number) => {
  const a = Math.abs(v);
  if (a < 4) return undefined;
  const s = [6, 14, 28, 50, 80].reduce((p, c) => (Math.abs(c - a * 0.5) < Math.abs(p - a * 0.5) ? c : p));
  return `url(#mb${s})`;
};
// whole-scene whip in / out
const sceneWhip = (f: number, dur: number, inLen = 6, outLen = 5, dist = 1400): React.CSSProperties => {
  const xin = interpolate(f, [0, inLen], [dist, 0], { ...C, easing: out });
  const xout = interpolate(f, [dur - outLen, dur], [0, -dist], { ...C, easing: Easing.in(Easing.cubic) });
  const v = f < inLen ? interpolate(f, [0, inLen], [dist / 3, 0], C) : interpolate(f, [dur - outLen, dur], [0, dist / 3], C);
  return { transform: `translateX(${xin + xout}px)`, filter: mbFilter(v) };
};
const pop = (f: number, at: number): React.CSSProperties => {
  const s = interpolate(f, [at, at + 4, at + 8], [0.4, 1.1, 1], { ...C, easing: out });
  return { transform: `scale(${s})`, opacity: f >= at ? 1 : 0 };
};
const rise = (f: number, at: number, d = 60): React.CSSProperties => ({
  transform: `translateY(${interpolate(f, [at, at + 8], [d, 0], { ...C, easing: out })}px)`,
  opacity: interpolate(f, [at, at + 4], [0, 1], C),
});

// ---------- camera over a 1920x1080 page capture ----------
type Cam = { cx: number; cy: number; w: number };
const camAt = (f: number, keys: [number, Cam][], ease = io): Cam => {
  const fs = keys.map((k) => k[0]);
  const g = (k: keyof Cam) => interpolate(f, fs, keys.map((x) => x[1][k]), { ...C, easing: ease });
  return { cx: g("cx"), cy: g("cy"), w: g("w") };
};
const Page: React.FC<{ cam: Cam; children: React.ReactNode }> = ({ cam, children }) => {
  const s = W / cam.w;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: BG }}>
      <div
        style={{
          position: "absolute",
          width: W,
          height: H,
          transformOrigin: "0 0",
          transform: `translate(${W / 2 - cam.cx * s}px, ${H / 2 - cam.cy * s}px) scale(${s})`,
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};
const Shot: React.FC<{ src: string }> = ({ src }) => <Img src={staticFile(src)} style={{ width: W, height: H, display: "block" }} />;
const Clip: React.FC<{ src: string; from?: number; rate?: number }> = ({ src, from = 0, rate = 1 }) => (
  <OffthreadVideo src={staticFile(src)} startFrom={from} playbackRate={rate} muted style={{ width: W, height: H, display: "block" }} />
);

// ---------- atoms ----------
const Logo: React.FC<{ size: number; parts?: number[]; color?: string }> = ({ size, parts = [1, 1, 1], color = NEON }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" style={{ overflow: "visible" }}>
    <g fill={color} stroke={color} strokeWidth={1.4} strokeLinejoin="round">
      <path d="M7 5.5H29L25 11.1H3Z" style={{ transform: `translateX(${(1 - parts[0]) * 60}px)`, opacity: parts[0] > 0.02 ? 1 : 0 }} />
      <path d="M7 14.3H22L18 19.9H3Z" style={{ transform: `translateX(${(1 - parts[1]) * 60}px)`, opacity: parts[1] > 0.02 ? 1 : 0 }} />
      <path d="M7 23.1H15L11 28.7H3Z" style={{ transform: `translateX(${(1 - parts[2]) * 60}px)`, opacity: parts[2] > 0.02 ? 1 : 0 }} />
    </g>
  </svg>
);

const Tag: React.FC<{ children: React.ReactNode; color?: string; style?: React.CSSProperties }> = ({ children, color = AQUA, style }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 14, ...mono(20, color), fontWeight: 600, ...style }}>
    <svg width="22" height="10" viewBox="0 0 22 10">
      <path d="M5 0H22L17 10H0Z" fill={color} />
    </svg>
    {children}
  </div>
);

const Sticker: React.FC<{ children: React.ReactNode; bg?: string; fg?: string; rot?: number; style?: React.CSSProperties }> = ({
  children,
  bg = AQUA,
  fg = BG,
  rot = -2.5,
  style,
}) => (
  <div
    style={{
      display: "inline-block",
      background: bg,
      color: fg,
      fontFamily: SANS,
      fontWeight: 800,
      fontStretch: "112%",
      fontSize: 36,
      letterSpacing: 0.5,
      textTransform: "uppercase",
      padding: "14px 28px",
      borderRadius: 10,
      transform: `rotate(${rot}deg)`,
      boxShadow: "0 18px 40px rgba(0,0,0,0.5)",
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    {children}
  </div>
);

const Cursor: React.FC<{ x: number; y: number; down?: boolean }> = ({ x, y, down }) => (
  <svg
    width="48"
    height="58"
    viewBox="0 0 18 22"
    style={{ position: "absolute", left: x, top: y, transform: `scale(${down ? 0.85 : 1})`, transformOrigin: "0 0", filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.6))", zIndex: 50 }}
  >
    <path d="M1 1 L1 17 L5.2 13.2 L8 20 L11 18.8 L8.3 12.2 L14 12.2 Z" fill="#fff" stroke="#000" strokeWidth="1.3" strokeLinejoin="round" />
  </svg>
);

// film grain + vignette on top of everything
const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={W} height={H} style={{ position: "absolute", opacity: 0.07, mixBlendMode: "overlay" }}>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={f % 12} />
        </filter>
        <rect width={W} height={H} filter="url(#grain)" />
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
    </AbsoluteFill>
  );
};

const Flash: React.FC<{ at: number; len?: number; color?: string; peak?: number }> = ({ at, len = 6, color = FROSTW, peak = 0.85 }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [at, at + 1, at + len], [0, peak, 0], C);
  return <AbsoluteFill style={{ background: color, opacity: o, pointerEvents: "none" }} />;
};

// words appear one by one
const Words: React.FC<{ text: string; at: number; per?: number; style: React.CSSProperties }> = ({ text, at, per = 3, style }) => {
  const f = useCurrentFrame();
  return (
    <div style={style}>
      {text.split(" ").map((w, i) => {
        const s = at + i * per;
        return (
          <span key={i} style={{ display: "inline-block", marginRight: "0.28em", ...rise(f, s, 40) }}>
            {w}
          </span>
        );
      })}
    </div>
  );
};

// ---------- 1. open: the site's line over the live aurora ----------
const Open: React.FC = () => {
  const f = useCurrentFrame();
  const dur = T.threat - T.open;
  const cam = camAt(f, [
    [0, { cx: 960, cy: 290, w: 1040 }],
    [dur, { cx: 960, cy: 285, w: 960 }],
  ], Easing.linear);
  return (
    <AbsoluteFill>
      <Page cam={cam}>
        <Clip src="site/clips/hero.mp4" />
      </Page>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,8,7,0.1) 0%, rgba(5,8,7,0.35) 45%, rgba(5,8,7,0.95) 100%)" }} />
      <AbsoluteFill style={{ padding: "0 150px", justifyContent: "flex-end", paddingBottom: 170, ...sceneWhip(f, dur, 1, 5) }}>
        <Tag style={{ marginBottom: 34, opacity: f > 2 ? 1 : 0 }}>FROST PROTOCOL · THE THREAT</Tag>
        <Words text="The quantum threat is real." at={4} per={3} style={head(118)} />
        <Words text="Its date is not." at={40} per={3} style={{ ...head(118, AQUA), marginTop: 6 }} />
      </AbsoluteFill>
      <Flash at={40} len={5} color={AQUA} peak={0.25} />
    </AbsoluteFill>
  );
};

// ---------- 2. the threat table: Ed25519 / Solana, 0 of 128 ----------
const Threat: React.FC = () => {
  const f = useCurrentFrame();
  const dur = T.layers - T.threat;
  const cam = camAt(f, [
    [0, { cx: 1108, cy: 560, w: 1500 }],
    [26, { cx: 1108, cy: 668, w: 1080 }],
    [dur, { cx: 1100, cy: 662, w: 1010 }],
  ]);
  const draw = interpolate(f, [28, 38], [0, 1], { ...C, easing: out });
  const per = 2 * (970 + 72);
  return (
    <AbsoluteFill style={sceneWhip(f, dur, 6, 5)}>
      <Page cam={cam}>
        <Shot src="site/hi/threat.png" />
        <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
          <rect x={622} y={622} width={970} height={72} rx={8} fill="rgba(255,92,138,0.07)" stroke={CRIT} strokeWidth={2.5} strokeDasharray={per} strokeDashoffset={per * (1 - draw)} opacity={draw > 0 ? 1 : 0} />
        </svg>
      </Page>
      <div style={{ position: "absolute", left: 120, top: 110, ...rise(f, 4, 30) }}>
        <Tag color={CRIT}>WHAT SHOR'S ALGORITHM BREAKS</Tag>
      </div>
      <div style={{ position: "absolute", left: 600, top: 790, ...pop(f, 38) }}>
        <Sticker bg={CRIT} rot={-3}>Solana's curve: 0 bits left</Sticker>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 3. six layers, six nights ----------
const LAYERS: [string, string, string, string][] = [
  ["L0", "Permafrost Ledger", "cores", "ONLINE"],
  ["L1", "Cryo-Lattice Shell", "radome", "ONLINE"],
  ["L2", "Coherence Freeze", "cryostat", "ARMED"],
  ["L3", "Ice Chain", "chain", "ONLINE"],
  ["L4", "Whiteout", "whiteout", "ARMED"],
  ["L5", "Absolute Zero", "seaice", "STANDBY"],
];
const statusColor = (s: string) => (s === "ONLINE" ? AQUA : s === "ARMED" ? NEON : ALERT);
const Layers: React.FC = () => {
  const f = useCurrentFrame();
  if (f < 15) {
    return (
      <AbsoluteFill style={{ background: BG, justifyContent: "center", padding: "0 150px" }}>
        <Tag style={{ marginBottom: 30 }}>THE PROTOCOL</Tag>
        <div style={{ ...head(190), ...rise(f, 0, 50) }}>Six layers.</div>
        <div style={{ ...head(190, AQUA), ...rise(f, 6, 50) }}>Six nights.</div>
      </AbsoluteFill>
    );
  }
  const i = Math.min(5, Math.floor((f - 15) / 15));
  const lf = f - 15 - i * 15;
  const [id, name, img, st] = LAYERS[i];
  const sc = interpolate(lf, [0, 15], [1.14, 1.06], C);
  const dx = (random(`dx${i}`) - 0.5) * 60;
  return (
    <AbsoluteFill style={{ background: BG }}>
      <AbsoluteFill style={{ transform: `scale(${sc}) translateX(${dx * (lf / 15)}px)` }}>
        <Img src={staticFile(`site/photos/${img}.webp`)} style={{ width: W, height: H, objectFit: "cover", filter: "saturate(0.85) contrast(1.05)" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(5,8,7,0.88) 0%, rgba(5,8,7,0.45) 50%, rgba(5,8,7,0.1) 100%)" }} />
      <div style={{ position: "absolute", left: 150, bottom: 230 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 22, marginBottom: 22 }}>
          <span style={mono(24, AQUA)}>NIGHT 0{i + 1} · {id}</span>
          <span style={{ display: "flex", alignItems: "center", gap: 10, ...mono(20, statusColor(st)) }}>
            <span style={{ width: 10, height: 10, borderRadius: 5, background: statusColor(st), boxShadow: `0 0 12px ${statusColor(st)}` }} />
            {st}
          </span>
        </div>
        <div style={{ ...head(140), transform: `translateX(${interpolate(lf, [0, 5], [80, 0], { ...C, easing: out })}px)`, filter: mbFilter(interpolate(lf, [0, 5], [60, 0], C)) }}>{name}</div>
      </div>
      {/* the site's layer rail */}
      <div style={{ position: "absolute", left: 150, right: 150, bottom: 110, display: "flex", gap: 14 }}>
        {LAYERS.map((l, k) => (
          <div key={k} style={{ flex: 1 }}>
            <div style={{ height: 3, background: k <= i ? AQUA : "rgba(210,232,224,0.15)", boxShadow: k === i ? `0 0 14px ${AQUA}` : undefined }} />
            <div style={{ ...mono(15, k === i ? FROSTW : DIM, 0.1), marginTop: 12, textTransform: "none" }}>{l[1]}</div>
          </div>
        ))}
      </div>
      <Flash at={15 + i * 15} len={3} peak={0.18} />
    </AbsoluteFill>
  );
};

// ---------- 4. command center: live ----------
const Command: React.FC = () => {
  const f = useCurrentFrame();
  const dur = T.term - T.command;
  if (f < 45) {
    const cam = camAt(f, [
      [0, { cx: 960, cy: 560, w: 1920 }],
      [45, { cx: 900, cy: 520, w: 1560 }],
    ], Easing.linear);
    return (
      <AbsoluteFill style={sceneWhip(f, 100, 6, 1)}>
        <Page cam={cam}>
          <Clip src="site/clips/command.mp4" from={6} />
        </Page>
        <div style={{ position: "absolute", left: 140, bottom: 120, ...pop(f, 10) }}>
          <Sticker rot={-3}>Live · 14 glacier nodes</Sticker>
        </div>
      </AbsoluteFill>
    );
  }
  const lf = f - 45;
  const cam = camAt(lf, [
    [0, { cx: 1440, cy: 800, w: 1060 }],
    [45, { cx: 1440, cy: 760, w: 980 }],
  ], Easing.linear);
  return (
    <AbsoluteFill style={sceneWhip(lf, dur - 45, 5, 5)}>
      <Page cam={cam}>
        <Shot src="site/hi/command.png" />
      </Page>
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(5,8,7,0.97) 0%, rgba(5,8,7,0.9) 40%, rgba(5,8,7,0) 62%)" }} />
      <div style={{ position: "absolute", left: 140, top: 330 }}>
        <Tag style={{ marginBottom: 30 }}>THE FIELD · LIVE LOG</Tag>
        <Words text="Every probe," at={2} per={3} style={head(110)} />
        <Words text="frozen in place." at={10} per={3} style={head(110, AQUA)} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- 5. terminal (the site's real commands + output) ----------
const Terminal: React.FC = () => {
  const f = useCurrentFrame();
  const dur = T.archive - T.term;
  const cmd = "freeze GLC-08";
  const typed = cmd.slice(0, Math.max(0, Math.floor((f - 5) / 1.3)));
  const depth = Math.max(0, Math.min(6, Math.floor((f - 34) / 3) + 1));
  const line = (at: number): React.CSSProperties => ({ opacity: f >= at ? 1 : 0, transform: `translateY(${f >= at && f < at + 2 ? 6 : 0}px)` });
  const sc = interpolate(f, [0, dur], [1.0, 1.06], C);
  return (
    <AbsoluteFill style={{ background: BG, ...sceneWhip(f, dur, 6, 5) }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 30% 20%, rgba(61,255,192,0.08), rgba(0,0,0,0) 60%)" }} />
      <div
        style={{
          position: "absolute",
          left: 130,
          top: 150,
          width: 1660,
          height: 780,
          background: PANEL,
          border: `1px solid ${LINE}`,
          borderRadius: 18,
          transform: `scale(${sc})`,
          transformOrigin: "20% 30%",
          boxShadow: "0 40px 120px rgba(0,0,0,0.6)",
        }}
      >
        <div style={{ height: 64, borderBottom: `1px solid ${LINE}`, display: "flex", alignItems: "center", gap: 10, padding: "0 28px" }}>
          {[CRIT, ALERT, AQUA].map((c, i) => (
            <div key={i} style={{ width: 13, height: 13, borderRadius: 7, background: c, opacity: 0.8 }} />
          ))}
          <span style={{ ...mono(17, FROSTW, 0.12), marginLeft: 14, fontWeight: 600 }}>FROST OS V4.1 · TERMINAL</span>
        </div>
        <div style={{ padding: "40px 48px", fontFamily: MONO, fontSize: 38, lineHeight: 1.75, color: FROSTW }}>
          <div>
            <span style={{ color: MUTE }}>operative@frost:~$ </span>
            {typed}
            <span style={{ opacity: Math.floor(f / 8) % 2 === 0 && f < 26 ? 1 : 0, color: AQUA }}>▍</span>
          </div>
          <div style={{ ...line(26), color: CRIT }}>TARGET LOCKED &nbsp; GLC-08 · thermal signature 0.917</div>
          <div style={{ ...line(30), color: AQUA }}>DECOHERENCE FIELD RAISED · L2</div>
          <div style={{ ...line(34), color: AQUA }}>FROST DEPTH {Array.from({ length: depth }, (_, k) => k + 1).join(" → ")}</div>
          <div style={{ ...line(56) }}>QUBIT STALL CONFIRMED · <span style={{ color: AQUA }}>threat frozen</span></div>
        </div>
      </div>
      <div style={{ position: "absolute", right: 170, top: 96, ...pop(f, 44) }}>
        <Sticker rot={3}>Real terminal. Type `scan`.</Sticker>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 6. archive ----------
const Archive: React.FC = () => {
  const f = useCurrentFrame();
  const dur = T.handle - T.archive;
  if (f < 38) {
    const cam = camAt(f, [
      [0, { cx: 900, cy: 520, w: 1400 }],
      [38, { cx: 860, cy: 600, w: 1150 }],
    ], Easing.linear);
    return (
      <AbsoluteFill style={sceneWhip(f, 100, 6, 1)}>
        <Page cam={cam}>
          <Shot src="site/hi/memo.png" />
        </Page>
        <div style={{ position: "absolute", left: 140, top: 120, ...pop(f, 8) }}>
          <Sticker rot={-3}>File 01 · declassified</Sticker>
        </div>
      </AbsoluteFill>
    );
  }
  const lf = f - 38;
  const cam = camAt(lf, [
    [0, { cx: 1119, cy: 560, w: 1000 }],
    [40, { cx: 1119, cy: 760, w: 1000 }],
    [dur - 38, { cx: 1119, cy: 770, w: 990 }],
  ]);
  const n = Math.round(interpolate(lf, [4, 14], [0, 3], C));
  return (
    <AbsoluteFill>
      <Page cam={cam}>
        <Shot src="site/hi/archive.png" />
      </Page>
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(5,8,7,0.98) 0%, rgba(5,8,7,0.92) 38%, rgba(5,8,7,0) 52%)" }} />
      <div style={{ position: "absolute", left: 140, top: 250 }}>
        <Tag style={{ marginBottom: 26 }}>THE ARCHIVE · ONE FILE A NIGHT</Tag>
        <div style={{ ...head(260), fontWeight: 600, letterSpacing: 2 }}>
          0{n}<span style={{ color: DIM }}>/12</span>
        </div>
        <Words text="Twelve files." at={6} per={3} style={{ ...head(84), marginTop: 18 }} />
        <Words text="One a night." at={12} per={3} style={head(84, AQUA)} />
      </div>
      <div style={{ position: "absolute", left: 980, top: 880, ...pop(f, 72) }}>
        <Sticker rot={-2.5}>File 04 opens 00:00 UTC</Sticker>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 7. the silence: type your handle ----------
const Handle: React.FC = () => {
  const f = useCurrentFrame();
  const name = "Frostlzero";
  const typed = name.slice(0, Math.max(0, Math.floor((f - 4) / 2)));
  const click = 34;
  const cx = interpolate(f, [0, 28, click], [1500, 1350, 1318], { ...C, easing: io });
  const cy = interpolate(f, [0, 28, click], [820, 590, 566], { ...C, easing: io });
  const down = f >= click && f < click + 4;
  return (
    <AbsoluteFill style={{ background: BG }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 60%, rgba(61,255,192,0.06), rgba(0,0,0,0) 60%)" }} />
      <div style={{ position: "absolute", left: 460, top: 360 }}>
        <Tag style={{ marginBottom: 24 }}>CLEARANCE OFFICE · SVALBARD</Tag>
        <div style={{ ...mono(20, MUTE), marginBottom: 18 }}>YOUR X HANDLE</div>
        <div style={{ display: "flex", gap: 20 }}>
          <div
            style={{
              width: 760,
              height: 110,
              borderRadius: 16,
              border: `2px solid ${AQUA}`,
              boxShadow: `0 0 0 6px rgba(61,255,192,0.08)`,
              background: "#070b0a",
              display: "flex",
              alignItems: "center",
              padding: "0 34px",
              fontFamily: MONO,
              fontSize: 50,
              color: FROSTW,
            }}
          >
            <span style={{ color: AQUA, marginRight: 18 }}>@</span>
            {typed}
            <span style={{ color: AQUA, opacity: Math.floor(f / 7) % 2 === 0 ? 1 : 0 }}>▍</span>
          </div>
          <div
            style={{
              width: 220,
              height: 110,
              borderRadius: 16,
              background: AQUA,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              ...head(40, BG),
              fontWeight: 800,
              transform: `scale(${down ? 0.94 : 1})`,
              boxShadow: f >= click ? `0 0 40px ${AQUA}` : undefined,
            }}
          >
            Issue
          </div>
        </div>
      </div>
      <Cursor x={cx} y={cy} down={down} />
    </AbsoluteFill>
  );
};

// ---------- 8. DROP: the card + levels ----------
const TIERS: [string, string][] = [
  ["CRYO-1", "any"],
  ["CRYO-2", "≥ 1"],
  ["CRYO-3", "≥ 100K"],
  ["CRYO-4", "≥ 1M"],
  ["CRYO-5", "≥ 10M"],
];
const Card: React.FC = () => {
  const f = useCurrentFrame();
  const dur = T.commit - T.card;
  if (f < 46) {
    const s = interpolate(f, [0, 8], [1.35, 1], { ...C, easing: out });
    const cam = camAt(f, [
      [0, { cx: 1233, cy: 357, w: 860 }],
      [46, { cx: 1233, cy: 357, w: 800 }],
    ], Easing.linear);
    const shake = f < 8 ? (random(`sh${f}`) - 0.5) * 24 : 0;
    const chroma = f < 6;
    return (
      <AbsoluteFill style={{ background: BG }}>
        <AbsoluteFill style={{ transform: `scale(${s}) translate(${shake}px, ${-shake}px)` }}>
          <Page cam={cam}>
            <Shot src="site/hi/clearance.png" />
          </Page>
          {chroma && (
            <AbsoluteFill style={{ mixBlendMode: "screen", opacity: 0.55, transform: "translateX(10px)", filter: "hue-rotate(140deg)" }}>
              <Page cam={cam}>
                <Shot src="site/hi/clearance.png" />
              </Page>
            </AbsoluteFill>
          )}
        </AbsoluteFill>
        <div style={{ position: "absolute", left: 130, top: 90, ...pop(f, 10) }}>
          <Sticker rot={-3}>Card issued</Sticker>
        </div>
        <div style={{ position: "absolute", right: 130, bottom: 90, ...pop(f, 22) }}>
          <Sticker bg={FROSTW} rot={2.5}>Issued, not bought.</Sticker>
        </div>
        <Flash at={0} len={7} peak={0.9} />
      </AbsoluteFill>
    );
  }
  const lf = f - 46;
  const lvl = Math.max(0, Math.min(5, Math.floor((lf - 6) / 5) + 1));
  return (
    <AbsoluteFill style={{ background: BG, ...sceneWhip(lf, dur - 46, 6, 5) }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 100%, rgba(61,255,192,0.12), rgba(0,0,0,0) 60%)" }} />
      <div style={{ position: "absolute", left: 150, top: 150 }}>
        <Tag style={{ marginBottom: 26 }}>CLEARANCE LEVEL</Tag>
        <Words text="Hold $FROST." at={0} per={3} style={head(120)} />
        <Words text="Raise your level." at={6} per={3} style={head(120, AQUA)} />
      </div>
      <div style={{ position: "absolute", left: 150, right: 150, top: 620, display: "flex", gap: 22 }}>
        {TIERS.map(([n, req], k) => {
          const on = k < lvl;
          return (
            <div key={k} style={{ flex: 1 }}>
              <div style={{ height: 12, borderRadius: 6, background: on ? AQUA : "rgba(210,232,224,0.12)", boxShadow: on ? `0 0 22px ${AQUA}` : undefined }} />
              <div style={{ ...head(48, on ? FROSTW : DIM), marginTop: 26 }}>{n}</div>
              <div style={{ ...mono(26, on ? AQUA : DIM, 0.08), marginTop: 10 }}>{req}</div>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 150, bottom: 90, ...mono(20, DIM, 0.08), textTransform: "none" }}>
        Your X handle issues the card. Your $FROST balance sets its level. Read-only.
      </div>
    </AbsoluteFill>
  );
};

// ---------- 9. the commit: countdown -> rehearsal ----------
const Commit: React.FC = () => {
  const f = useCurrentFrame();
  if (f < 51) {
    const cam = camAt(f, [
      [0, { cx: 960, cy: 470, w: 1500 }],
      [51, { cx: 960, cy: 470, w: 1300 }],
    ], Easing.linear);
    return (
      <AbsoluteFill style={sceneWhip(f, 100, 6, 1)}>
        <Page cam={cam}>
          <Clip src="site/clips/deepfreeze.mp4" />
        </Page>
        <div style={{ position: "absolute", left: 700, top: 860, ...pop(f, 12) }}>
          <Sticker rot={-2.5}>Jan 1 · 00:00 · your time</Sticker>
        </div>
      </AbsoluteFill>
    );
  }
  const lf = f - 51;
  const cam = camAt(lf, [
    [0, { cx: 960, cy: 520, w: 1300 }],
    [69, { cx: 960, cy: 520, w: 1000 }],
  ], Easing.linear);
  return (
    <AbsoluteFill>
      <Page cam={cam}>
        <Clip src="site/clips/rehearse.mp4" from={119} />
      </Page>
      <div style={{ position: "absolute", left: 0, right: 0, top: 120, display: "flex", justifyContent: "center", ...rise(lf, 2, 30) }}>
        <Words text="At midnight, the last layer commits." at={2} per={2} style={{ ...head(70), textAlign: "center" }} />
      </div>
      <Flash at={0} len={4} color={AQUA} peak={0.3} />
    </AbsoluteFill>
  );
};

// ---------- 10. 2027 · all threats frozen (the site's rehearsal screen) ----------
const Zero: React.FC = () => {
  const f = useCurrentFrame();
  const dur = T.end - T.zero;
  const cam = camAt(f, [
    [0, { cx: 960, cy: 470, w: 1100 }],
    [10, { cx: 960, cy: 470, w: 1450 }],
    [dur, { cx: 960, cy: 480, w: 1560 }],
  ], out);
  const shake = f < 7 ? (random(`z${f}`) - 0.5) * 30 : 0;
  return (
    <AbsoluteFill style={{ transform: `translate(${shake}px, ${shake * 0.6}px)`, opacity: interpolate(f, [dur - 6, dur], [1, 0], C) }}>
      <Page cam={cam}>
        <Shot src="site/hi/zero.png" />
      </Page>
      <Flash at={0} len={8} peak={1} />
    </AbsoluteFill>
  );
};

// ---------- 11. end card ----------
const End: React.FC = () => {
  const f = useCurrentFrame();
  const parts = [0, 3, 6].map((d) => interpolate(f, [d, d + 9], [0, 1], { ...C, easing: out }));
  return (
    <AbsoluteFill style={{ background: BG, alignItems: "center", justifyContent: "center" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 120%, rgba(61,255,192,0.18), rgba(0,0,0,0) 55%)" }} />
      <div style={{ display: "flex", alignItems: "center", gap: 34 }}>
        <Logo size={150} parts={parts} />
        <div style={{ ...head(170), fontWeight: 800, letterSpacing: 14, ...rise(f, 8, 30) }}>Frost</div>
      </div>
      <div style={{ ...head(46, AQUA), marginTop: 34, letterSpacing: 4, ...rise(f, 14, 24) }}>Freeze the quantum threat.</div>
      <div style={{ display: "flex", gap: 18, marginTop: 50, ...rise(f, 20, 20) }}>
        {["$FROST", "CA · soon", "@Frostlzero"].map((t, i) => (
          <div key={i} style={{ border: `1px solid ${i === 2 ? AQUA : LINE}`, background: i === 2 ? AQUA : PANEL, color: i === 2 ? BG : FROSTW, borderRadius: 12, padding: "16px 30px", fontFamily: SANS, fontWeight: 700, fontSize: 32, letterSpacing: 1 }}>
            {t}
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", bottom: 60, ...mono(17, DIM, 0.1), textTransform: "none", opacity: interpolate(f, [24, 32], [0, 1], C) }}>
        A story, not a security product. The cryptography in the Academy is real.
      </div>
    </AbsoluteFill>
  );
};

// ---------- audio ----------
const sfx: [number, string, number][] = [
  [T.open + 2, "whoosh", 0.35],
  [T.open + 40, "hit", 0.45],
  [T.threat - 4, "swipe", 0.5],
  [T.threat + 28, "lock", 0.55],
  [T.threat + 38, "pop", 0.6],
  [T.layers - 4, "swipe", 0.5],
  [T.layers + 15, "hit", 0.3],
  [T.layers + 30, "hit", 0.3],
  [T.layers + 45, "hit", 0.3],
  [T.layers + 60, "hit", 0.3],
  [T.layers + 75, "hit", 0.3],
  [T.layers + 90, "hit", 0.3],
  [T.command - 3, "swipe", 0.5],
  [T.command + 10, "pop", 0.55],
  [T.command + 42, "swipe", 0.45],
  [T.command + 46, "data", 0.3],
  [T.term - 4, "swipe", 0.5],
  [T.term + 5, "type", 0.4],
  [T.term + 26, "alarm", 0.3],
  [T.term + 34, "scan", 0.35],
  [T.term + 44, "pop", 0.55],
  [T.term + 56, "freeze", 0.4],
  [T.archive - 4, "swipe", 0.5],
  [T.archive + 8, "pop", 0.5],
  [T.archive + 36, "swipe", 0.45],
  [T.archive + 72, "pop", 0.55],
  [T.handle - 2, "freeze", 0.6],
  [T.handle + 4, "type", 0.55],
  [T.handle + 34, "click", 0.9],
  [T.card, "impact", 0.9],
  [T.card + 10, "pop", 0.55],
  [T.card + 22, "pop", 0.5],
  [T.card + 44, "swipe", 0.5],
  [T.card + 52, "lvl", 0.35],
  [T.card + 57, "lvl", 0.4],
  [T.card + 62, "lvl", 0.45],
  [T.card + 67, "lvl", 0.5],
  [T.card + 72, "lvl", 0.55],
  [T.commit - 4, "swipe", 0.5],
  [T.commit + 12, "pop", 0.5],
  [T.commit + 51, "glitch", 0.4],
  [T.zero, "impact", 0.85],
  [T.zero + 2, "crackle", 0.4],
  [T.end, "whoosh", 0.35],
];

export const FrostSite: React.FC = () => (
  <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
    <BlurDefs />
    <Sequence from={T.open} durationInFrames={T.threat - T.open}>
      <Open />
    </Sequence>
    <Sequence from={T.threat} durationInFrames={T.layers - T.threat}>
      <Threat />
    </Sequence>
    <Sequence from={T.layers} durationInFrames={T.command - T.layers}>
      <Layers />
    </Sequence>
    <Sequence from={T.command} durationInFrames={T.term - T.command}>
      <Command />
    </Sequence>
    <Sequence from={T.term} durationInFrames={T.archive - T.term}>
      <Terminal />
    </Sequence>
    <Sequence from={T.archive} durationInFrames={T.handle - T.archive}>
      <Archive />
    </Sequence>
    <Sequence from={T.handle} durationInFrames={T.card - T.handle}>
      <Handle />
    </Sequence>
    <Sequence from={T.card} durationInFrames={T.commit - T.card}>
      <Card />
    </Sequence>
    <Sequence from={T.commit} durationInFrames={T.zero - T.commit}>
      <Commit />
    </Sequence>
    <Sequence from={T.zero} durationInFrames={T.end - T.zero}>
      <Zero />
    </Sequence>
    <Sequence from={T.end}>
      <End />
    </Sequence>
    <Grain />

    <Audio src={staticFile("audio/site.mp3")} volume={(x) => interpolate(x, [0, 2, T.total - 10, T.total], [0, 0.8, 0.8, 0], C)} />
    {sfx.map(([at, file, vol], i) => (
      <Sequence key={i} from={at}>
        <Audio src={staticFile(`audio/${file}.mp3`)} volume={vol} />
      </Sequence>
    ))}
  </AbsoluteFill>
);

export const FrostSiteComposition = () => (
  <Composition id="FrostSite" component={FrostSite} durationInFrames={T.total} fps={FPS} width={W} height={H} />
);
