import React from "react";
import {
  AbsoluteFill,
  Composition,
  Easing,
  Sequence,
  continueRender,
  delayRender,
  interpolate,
  random,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { Audio } from "@remotion/media";

// ---------- fonts ----------
const DISP = "LChakra";
const MONO = "LJet";
if (typeof document !== "undefined") {
  const h = delayRender("launch-fonts");
  const list: [string, string, string, string][] = [
    [DISP, "500", "normal", "chakra-petch-latin-500-normal.woff2"],
    [DISP, "600", "normal", "chakra-petch-latin-600-normal.woff2"],
    [DISP, "700", "normal", "chakra-petch-latin-700-normal.woff2"],
    [DISP, "500", "italic", "chakra-petch-latin-500-italic.woff2"],
    [DISP, "700", "italic", "chakra-petch-latin-700-italic.woff2"],
    [MONO, "400", "normal", "jetbrains-mono-latin-400-normal.woff2"],
    [MONO, "500", "normal", "jetbrains-mono-latin-500-normal.woff2"],
  ];
  Promise.all(
    list.map(([fam, weight, style, file]) => {
      const ff = new FontFace(fam, `url(${staticFile(`fonts/${file}`)})`, { weight, style });
      document.fonts.add(ff);
      return ff.load();
    }),
  ).then(() => continueRender(h));
}

// ---------- palette ----------
const INK = "#061013";
const MINT = "#5DFDB4";
const ICE = "#E6F6F0";
const DEEP = "#0C1F1C";
const GREY = "#6E7E79";
const W = 1920;
const H = 1080;
const FPS = 30;
const C = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const out = Easing.bezier(0.16, 1, 0.3, 1);
const io = Easing.bezier(0.65, 0, 0.35, 1);

// beat grid: 120bpm, first beat at frame 2
const B = (n: number) => 2 + n * 15;
const S1 = 0;
const S2 = B(3); // 47  install / request clearance
const S3 = B(7); // 107 the card + levels
const S4 = B(12); // 182 files
const S5 = B(16); // 242 frost wipe -> sealed countdown
const S6 = B(19); // 287 hit cards
const S7 = B(24); // 362 end
const TOTAL = 450;

const disp = (w: number, italic = false): React.CSSProperties => ({
  fontFamily: DISP,
  fontWeight: w,
  fontStyle: italic ? "italic" : "normal",
  textTransform: "uppercase",
  letterSpacing: -1,
});
const mono = (size: number, color = GREY): React.CSSProperties => ({
  fontFamily: MONO,
  fontSize: size,
  letterSpacing: 3,
  color,
  textTransform: "uppercase",
});

// ---------- directional motion blur ----------
const BlurDefs: React.FC = () => (
  <svg width="0" height="0" style={{ position: "absolute" }}>
    {[6, 14, 28, 50, 80].map((s) => (
      <filter id={`mb${s}`} key={s} x="-50%" y="-10%" width="200%" height="120%">
        <feGaussianBlur stdDeviation={`${s} 0`} />
      </filter>
    ))}
    {[6, 14, 28].map((s) => (
      <filter id={`vb${s}`} key={`v${s}`} x="-10%" y="-50%" width="120%" height="200%">
        <feGaussianBlur stdDeviation={`0 ${s}`} />
      </filter>
    ))}
  </svg>
);
const mbFilter = (v: number, vertical = false) => {
  const a = Math.abs(v);
  if (a < 4) return undefined;
  const steps = vertical ? [6, 14, 28] : [6, 14, 28, 50, 80];
  const s = steps.reduce((p, c) => (Math.abs(c - a * 0.5) < Math.abs(p - a * 0.5) ? c : p));
  return `url(#${vertical ? "vb" : "mb"}${s})`;
};

// whip-in from the right, whip-out to the left; returns style for a block
const whip = (f: number, dur: number, inLen = 7, outLen = 6, dist = 900): React.CSSProperties => {
  const xin = interpolate(f, [0, inLen], [dist, 0], { ...C, easing: out });
  const xout = interpolate(f, [dur - outLen, dur], [0, -dist], { ...C, easing: Easing.in(Easing.cubic) });
  const x = xin + xout;
  const v = f < inLen ? interpolate(f, [0, inLen], [dist / 3, 0], C) : interpolate(f, [dur - outLen, dur], [0, dist / 3], C);
  return { transform: `translateX(${x}px)`, filter: mbFilter(v) };
};

const pop = (f: number, at: number): React.CSSProperties => {
  const s = interpolate(f, [at, at + 4, at + 8], [0.4, 1.12, 1], { ...C, easing: out });
  return { transform: `scale(${s})`, opacity: f >= at ? 1 : 0 };
};

// ---------- atoms ----------
const Logo: React.FC<{ size: number; color?: string; parts?: number[] }> = ({ size, color = MINT, parts = [1, 1, 1] }) => (
  <svg width={size} height={size * 0.82} viewBox="0 0 100 82" style={{ overflow: "visible" }}>
    <path d="M22 0 H100 L86 20 H8 Z" fill={color} style={{ transform: `translateX(${(1 - parts[0]) * 220}px)`, opacity: parts[0] > 0 ? 1 : 0 }} />
    <path d="M14 31 H78 L64 51 H0 Z" fill={color} style={{ transform: `translateX(${(1 - parts[1]) * 220}px)`, opacity: parts[1] > 0 ? 1 : 0 }} />
    <path d="M14 62 H48 L34 82 H0 Z" fill={color} style={{ transform: `translateX(${(1 - parts[2]) * 220}px)`, opacity: parts[2] > 0 ? 1 : 0 }} />
  </svg>
);

const Sticker: React.FC<{ children: React.ReactNode; rot?: number; bg?: string; fg?: string; style?: React.CSSProperties }> = ({
  children,
  rot = -3,
  bg = INK,
  fg = ICE,
  style,
}) => (
  <div
    style={{
      display: "inline-block",
      background: bg,
      color: fg,
      fontFamily: DISP,
      fontWeight: 700,
      fontStyle: "italic",
      fontSize: 38,
      textTransform: "uppercase",
      padding: "14px 30px",
      borderRadius: 999,
      transform: `rotate(${rot}deg)`,
      boxShadow: "0 12px 30px rgba(0,0,0,0.25)",
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    {children}
  </div>
);

const Cursor: React.FC<{ x: number; y: number; down?: boolean }> = ({ x, y, down }) => (
  <svg
    width="54"
    height="64"
    viewBox="0 0 18 22"
    style={{ position: "absolute", left: x, top: y, transform: `scale(${down ? 0.85 : 1})`, transformOrigin: "0 0", filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.35))", zIndex: 50 }}
  >
    <path d="M1 1 L1 17 L5.2 13.2 L8 20 L11 18.8 L8.3 12.2 L14 12.2 Z" fill="#fff" stroke="#000" strokeWidth="1.3" strokeLinejoin="round" />
  </svg>
);

// cursor path helper: list of [frame, x, y]
const path = (f: number, pts: [number, number, number][]) => {
  const fs = pts.map((p) => p[0]);
  const x = interpolate(f, fs, pts.map((p) => p[1]), { ...C, easing: io });
  const y = interpolate(f, fs, pts.map((p) => p[2]), { ...C, easing: io });
  return { x, y };
};

const Browser: React.FC<{ children: React.ReactNode; w: number; h: number; url?: string }> = ({ children, w, h, url = "frost — clearance" }) => (
  <div style={{ width: w, height: h, borderRadius: 18, background: INK, overflow: "hidden", boxShadow: "0 40px 90px rgba(0,0,0,0.35)", border: "1px solid rgba(255,255,255,0.08)" }}>
    <div style={{ height: 54, background: "#0d1a1c", display: "flex", alignItems: "center", gap: 10, padding: "0 20px" }}>
      {["#2a3a38", "#2a3a38", "#2a3a38"].map((c, i) => (
        <div key={i} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />
      ))}
      <div style={{ flex: 1, marginLeft: 20, height: 30, borderRadius: 8, background: "#071214", ...mono(15), display: "flex", alignItems: "center", paddingLeft: 16, letterSpacing: 1, textTransform: "none" }}>
        {url}
      </div>
    </div>
    <div style={{ position: "relative", height: h - 54 }}>{children}</div>
  </div>
);

// ---------- scenes ----------

// 1. opener: big type whips in on ICE
const Open: React.FC = () => {
  const f = useCurrentFrame();
  const dur = S2 - S1;
  const l2 = interpolate(f, [6, 13], [700, 0], { ...C, easing: out });
  const l2v = interpolate(f, [6, 13], [240, 0], C);
  return (
    <AbsoluteFill style={{ background: ICE, padding: "0 130px", justifyContent: "center" }}>
      <div style={{ ...mono(22, "#4c5b57"), marginBottom: 26, opacity: f > 2 ? 1 : 0 }}>FROST PROTOCOL · FILE 00</div>
      <div style={whip(f, dur, 7, 5)}>
        <div style={{ ...disp(700), fontSize: 200, color: INK, lineHeight: 0.92 }}>Freeze the</div>
      </div>
      <div style={{ transform: `translateX(${l2 + interpolate(f, [dur - 5, dur], [0, -900], { ...C, easing: Easing.in(Easing.cubic) })}px)`, filter: mbFilter(l2v || (f > dur - 5 ? 300 : 0)) }}>
        <div style={{ ...disp(700, true), fontSize: 200, color: INK, lineHeight: 0.92 }}>
          quantum <span style={{ background: MINT, padding: "0 18px" }}>threat.</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// 2. product: request clearance with a cursor
const Request: React.FC = () => {
  const f = useCurrentFrame();
  const dur = S3 - S2;
  const click = 30;
  const cur = path(f, [
    [0, 1500, 980],
    [12, 1260, 760],
    [26, 1080, 650],
    [click, 1080, 650],
    [dur, 1110, 690],
  ]);
  const pressed = f >= click && f < click + 4;
  const done = f >= click + 4;
  return (
    <AbsoluteFill style={{ background: MINT }}>
      <div style={{ position: "absolute", left: 120, top: 250, width: 560, ...whip(f, dur, 7, 6) }}>
        <div style={{ ...mono(22, DEEP) }}>STEP 01</div>
        <div style={{ ...disp(700), fontSize: 120, color: INK, lineHeight: 0.92, marginTop: 14 }}>
          Your X
          <br />
          handle.
        </div>
        <div style={{ ...disp(500), fontSize: 40, color: DEEP, marginTop: 24, textTransform: "none", letterSpacing: 0 }}>issues your card.</div>
      </div>
      <div style={{ position: "absolute", left: 760, top: 190, ...whip(f, dur, 9, 6, 1200) }}>
        <Browser w={1040} h={640}>
          <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 70% 0%, rgba(93,253,180,0.18), rgba(0,0,0,0) 60%)" }} />
          <div style={{ position: "absolute", left: 60, top: 60 }}>
            <div style={{ ...mono(16, MINT) }}>▰ ACCESS 05</div>
            <div style={{ ...disp(700), fontSize: 70, color: ICE, lineHeight: 0.95, marginTop: 16 }}>
              Clearance is issued,
              <br />
              not bought.
            </div>
            <div style={{ ...mono(18, "#9db3ad"), marginTop: 30, textTransform: "none", letterSpacing: 0 }}>@handle</div>
            <div style={{ width: 520, height: 64, marginTop: 10, borderRadius: 10, border: "1px solid rgba(255,255,255,0.18)", display: "flex", alignItems: "center", paddingLeft: 20, ...mono(26, ICE), textTransform: "none", letterSpacing: 0 }}>
              @you<span style={{ opacity: f % 14 < 7 ? 1 : 0, color: MINT }}>|</span>
            </div>
            <div
              style={{
                marginTop: 26,
                width: 420,
                height: 80,
                borderRadius: 10,
                background: done ? ICE : MINT,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 16,
                ...disp(700),
                fontSize: 28,
                color: INK,
                transform: `scale(${pressed ? 0.95 : 1})`,
              }}
            >
              {done ? "✓ CARD ISSUED" : "REQUEST CLEARANCE →"}
            </div>
          </div>
        </Browser>
      </div>
      <Cursor x={cur.x} y={cur.y} down={pressed} />
      <div style={{ position: "absolute", left: 1240, top: 170, ...pop(f, click + 6) }}>
        <Sticker rot={4}>Card issued.</Sticker>
      </div>
    </AbsoluteFill>
  );
};

// 3. the card, then levels CRYO-1 -> 2 -> 3
const Card: React.FC<{ lvl: number; flash: number }> = ({ lvl, flash }) => (
  <div
    style={{
      width: 760,
      height: 470,
      borderRadius: 22,
      background: "linear-gradient(140deg, #0f1d1d, #071012 60%, #0d2a22)",
      border: "1px solid rgba(255,255,255,0.10)",
      borderTop: `6px solid ${MINT}`,
      padding: "38px 46px",
      boxSizing: "border-box",
      position: "relative",
      boxShadow: `0 40px 90px rgba(0,0,0,0.45), 0 0 ${60 * flash}px rgba(93,253,180,${0.5 * flash})`,
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
      <Logo size={44} />
      <span style={{ ...disp(700), fontSize: 26, color: ICE, letterSpacing: 8 }}>Frost</span>
      <span style={{ flex: 1 }} />
      <span style={{ ...mono(15) }}>Clearance credential</span>
    </div>
    <div style={{ ...mono(15), marginTop: 50 }}>Operative</div>
    <div style={{ fontFamily: MONO, fontWeight: 500, fontSize: 60, color: ICE, marginTop: 4 }}>@you</div>
    <div style={{ display: "flex", gap: 90, marginTop: 34 }}>
      <div>
        <div style={{ ...mono(15) }}>Level</div>
        <div style={{ ...disp(700), fontSize: 54, color: MINT, marginTop: 2 }}>CRYO-{lvl}</div>
        <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} style={{ width: 44, height: 8, borderRadius: 4, background: i <= lvl ? MINT : "rgba(255,255,255,0.14)" }} />
          ))}
        </div>
      </div>
      <div>
        <div style={{ ...mono(15) }}>Snowflake ID</div>
        <div style={{ fontFamily: MONO, fontSize: 36, color: ICE, marginTop: 12 }}>D6D8-78F2</div>
      </div>
    </div>
  </div>
);

const Levels: React.FC = () => {
  const f = useCurrentFrame();
  const dur = S4 - S3;
  const steps = [0, 30, 45]; // relative beats: card in, lvl2, lvl3
  const lvl = f >= steps[2] ? 3 : f >= steps[1] ? 2 : 1;
  const lastStep = f >= steps[2] ? steps[2] : f >= steps[1] ? steps[1] : 0;
  const flash = lastStep ? interpolate(f - lastStep, [0, 10], [1, 0], C) : 0;
  const hold = lvl === 1 ? "0" : lvl === 2 ? "SOME" : "MORE";
  const bump = lastStep ? interpolate(f - lastStep, [0, 5], [-120, 0], { ...C, easing: out }) : 0;
  const bumpV = lastStep ? interpolate(f - lastStep, [0, 5], [40, 0], C) : 0;
  return (
    <AbsoluteFill style={{ background: INK }}>
      <div style={{ position: "absolute", left: 130, top: 260, ...whip(f, dur, 7, 6) }}>
        <div style={{ ...mono(22, MINT) }}>Hold $FROST</div>
        <div style={{ overflow: "hidden", height: 215 }}>
          <div style={{ ...disp(700), fontSize: 210, color: ICE, lineHeight: 1, transform: `translateY(${bump}px)`, filter: mbFilter(bumpV, true) }}>
            CRYO-{lvl}
          </div>
        </div>
        <div style={{ ...mono(24, GREY), marginTop: 10 }}>
          $FROST held: <span style={{ color: ICE }}>{hold}</span>
        </div>
      </div>
      <div style={{ position: "absolute", left: 1050, top: 300, transform: `rotate(${interpolate(f, [0, dur], [-4, -1])}deg)`, ...whip(f, dur, 9, 6, 1200) }}>
        <Card lvl={lvl} flash={flash} />
      </div>
      <div style={{ position: "absolute", left: 1120, top: 220, ...pop(f, steps[2] + 3) }}>
        <Sticker rot={-4} bg={MINT} fg={INK}>
          Hold more. Go deeper.
        </Sticker>
      </div>
    </AbsoluteFill>
  );
};

// 4. archive: cursor clicks file 01, it opens
const Files: React.FC = () => {
  const f = useCurrentFrame();
  const dur = S5 - S4;
  const click = 30;
  const cur = path(f, [
    [0, 1700, 1000],
    [20, 1690, 548],
    [click, 1690, 548],
    [dur, 1710, 570],
  ]);
  const open = f >= click + 3;
  const rows = ["The Cold Room", "Incident 0001", "L1 Cryo-Lattice Shell", "Sealed", "Sealed", "Sealed"];
  const modal = interpolate(f, [click + 3, click + 10], [0, 1], { ...C, easing: out });
  return (
    <AbsoluteFill style={{ background: ICE }}>
      <div style={{ position: "absolute", left: 130, top: 170, ...whip(f, dur, 7, 6) }}>
        <div style={{ ...disp(700), fontSize: 170, color: INK, lineHeight: 0.9 }}>12 files.</div>
        <div style={{ ...disp(700, true), fontSize: 170, color: "#9fb6af", lineHeight: 0.9 }}>One a night.</div>
      </div>
      <div style={{ position: "absolute", left: 130, top: 520, width: 1640, ...whip(f, dur, 9, 6, 1200) }}>
        {rows.map((t, i) => {
          const isOpen = i < 3;
          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                height: 72,
                borderTop: "2px solid rgba(6,16,19,0.12)",
                ...disp(600),
                fontSize: 36,
                color: isOpen ? INK : "#a5b5b0",
                textTransform: "none",
                letterSpacing: 0,
              }}
            >
              <span style={{ width: 110, fontFamily: MONO, fontSize: 30 }}>{String(i + 1).padStart(2, "0")}</span>
              <span style={{ flex: 1 }}>{t}</span>
              <span style={{ ...mono(24, isOpen ? DEEP : "#a5b5b0"), padding: "8px 16px", borderRadius: 8, background: isOpen ? (i === 0 && f >= click && f < click + 4 ? "#bdeedb" : MINT) : "transparent" }}>
                {isOpen ? "Read →" : i === 3 ? "Tonight" : `Dec 0${i + 2}`}
              </span>
            </div>
          );
        })}
      </div>
      {open && (
        <div style={{ position: "absolute", left: 1240, top: 120, opacity: modal, transform: `translateY(${(1 - modal) * 40}px) scale(${0.92 + 0.08 * modal})` }}>
          <div style={{ width: 600, background: INK, borderRadius: 18, padding: "36px 44px", boxShadow: "0 40px 90px rgba(0,0,0,0.35)" }}>
            <div style={{ ...mono(18, MINT) }}>File 01 · declassified</div>
            <div style={{ ...disp(700), fontSize: 56, color: ICE, marginTop: 12 }}>The Cold Room</div>
            {[88, 96, 72, 90, 60].map((w, i) => (
              <div key={i} style={{ height: 14, width: `${w}%`, background: i === 2 ? "#000" : "rgba(230,246,240,0.18)", borderRadius: 3, marginTop: 18 }} />
            ))}
          </div>
        </div>
      )}
      <Cursor x={cur.x} y={cur.y} down={f >= click && f < click + 4} />
      <div style={{ position: "absolute", left: 140, top: 940, ...pop(f, 8) }}>
        <Sticker rot={-2}>3 / 12 open</Sticker>
      </div>
    </AbsoluteFill>
  );
};

// 5. frost wipe (ice cells fill the frame), then file 04 countdown
const Sealed: React.FC = () => {
  const f = useCurrentFrame();
  const cell = 60;
  const cols = Math.ceil(W / cell);
  const rows = Math.ceil(H / cell);
  const cells: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      // freeze spreads from the top, uneven like frost
      const t0 = r * 0.9 + random(`fz${r}-${c}`) * 5;
      const t1 = 18 + (rows - r) * 0.5 + random(`fo${r}-${c}`) * 6;
      const on = f >= t0 && f < t1;
      if (!on) continue;
      const shade = random(`fs${r}-${c}`);
      cells.push(
        <div
          key={`${r}-${c}`}
          style={{
            position: "absolute",
            left: c * cell,
            top: r * cell,
            width: cell - 4,
            height: cell - 4,
            background: shade > 0.7 ? MINT : shade > 0.35 ? ICE : "#b9ece0",
          }}
        />,
      );
    }
  }
  const secs = 9 * 3600 + 41 * 60 + 13 - Math.floor(f / FPS);
  const t = `${String(Math.floor(secs / 3600)).padStart(2, "0")}:${String(Math.floor((secs % 3600) / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;
  const show = f >= 16;
  return (
    <AbsoluteFill style={{ background: DEEP }}>
      {show && (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
          <div style={{ ...mono(26, MINT) }}>File 04 · sealed</div>
          <div style={{ fontFamily: MONO, fontWeight: 500, fontSize: 250, color: ICE, letterSpacing: -6, marginTop: 10 }}>{t}</div>
          <div style={{ marginTop: 20, ...pop(f, 24) }}>
            <Sticker bg={MINT} fg={INK} rot={-3}>
              One file. Every night.
            </Sticker>
          </div>
        </AbsoluteFill>
      )}
      {cells}
    </AbsoluteFill>
  );
};

// 6. hit cards on the beat
const Hit: React.FC<{ lines: string[]; bg: string; fg: string; accent?: number; small?: string }> = ({ lines, bg, fg, accent = -1, small }) => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, 5], [260, 0], { ...C, easing: out });
  const v = interpolate(f, [0, 5], [120, 0], C);
  return (
    <AbsoluteFill style={{ background: bg, justifyContent: "center", paddingLeft: 130 }}>
      <div style={{ transform: `translateX(${x}px)`, filter: mbFilter(v) }}>
        {lines.map((l, i) => (
          <div key={i} style={{ ...disp(700, i === accent), fontSize: 190, color: i === accent ? (bg === INK ? MINT : INK) : fg, lineHeight: 0.92 }}>
            {l}
          </div>
        ))}
      </div>
      {small && <div style={{ ...mono(24, fg), opacity: 0.7, marginTop: 30, textTransform: "none", letterSpacing: 1 }}>{small}</div>}
    </AbsoluteFill>
  );
};

// 7. end card: logo assembles, wordmark types, cursor taps handle
const End: React.FC = () => {
  const f = useCurrentFrame();
  const parts = [0, 1, 2].map((i) => interpolate(f, [i * 3, i * 3 + 7], [0, 1], { ...C, easing: out }));
  const word = "FROST";
  const typed = word.slice(0, Math.floor(interpolate(f, [12, 24], [0, 5], C)));
  const click = 58;
  const cur = path(f, [
    [0, 1500, 1100],
    [40, 1060, 830],
    [click, 1060, 830],
    [88, 1080, 850],
  ]);
  return (
    <AbsoluteFill style={{ background: INK, justifyContent: "center", alignItems: "center" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 40% 40% at 50% 45%, rgba(93,253,180,0.14), rgba(0,0,0,0) 70%)" }} />
      <Logo size={190} parts={parts} />
      <div style={{ ...disp(700), fontSize: 170, color: ICE, letterSpacing: 18, marginTop: 30, height: 170, lineHeight: 1 }}>
        {typed}
        {typed.length < 5 && <span style={{ color: MINT }}>▌</span>}
      </div>
      <div style={{ ...mono(24, GREY), marginTop: 26, letterSpacing: 8, opacity: f >= 26 ? 1 : 0 }}>29 nights to absolute zero · on solana</div>
      <div
        style={{
          marginTop: 50,
          padding: "20px 44px",
          borderRadius: 12,
          background: f >= click && f < click + 4 ? "#bdeedb" : MINT,
          ...disp(700),
          fontSize: 36,
          color: INK,
          textTransform: "none",
          letterSpacing: 0,
          transform: `scale(${f >= click && f < click + 4 ? 0.95 : 1})`,
          ...pop(f, 32),
        }}
      >
        @Frostlzero
      </div>
      <Cursor x={cur.x} y={cur.y} down={f >= click && f < click + 4} />
    </AbsoluteFill>
  );
};

// ---------- audio cues ----------
const sfx: [number, string, number][] = [
  [S1, "swipe", 0.5],
  [S1 + 6, "swipe", 0.4],
  [S2 - 4, "swipe", 0.5],
  [S2 + 30, "click", 0.8],
  [S2 + 36, "pop", 0.6],
  [S3 - 4, "swipe", 0.5],
  [S3 + 30, "lvl", 0.5],
  [S3 + 45, "lvl", 0.6],
  [S3 + 48, "pop", 0.6],
  [S4 - 4, "swipe", 0.5],
  [S4 + 8, "pop", 0.5],
  [S4 + 30, "click", 0.8],
  [S5, "freeze", 0.7],
  [S5 + 24, "pop", 0.6],
  [S6, "swipe", 0.5],
  [S6 + 25, "swipe", 0.5],
  [S6 + 50, "swipe", 0.5],
  [S7, "impact", 0.7],
  [S7 + 12, "type", 0.35],
  [S7 + 58, "click", 0.8],
];

export const FrostLaunch: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <BlurDefs />
      <Sequence from={S1} durationInFrames={S2 - S1}>
        <Open />
      </Sequence>
      <Sequence from={S2} durationInFrames={S3 - S2}>
        <Request />
      </Sequence>
      <Sequence from={S3} durationInFrames={S4 - S3}>
        <Levels />
      </Sequence>
      <Sequence from={S4} durationInFrames={S5 - S4}>
        <Files />
      </Sequence>
      <Sequence from={S5} durationInFrames={S6 - S5}>
        <Sealed />
      </Sequence>
      <Sequence from={S6} durationInFrames={25}>
        <Hit lines={["Issued,", "not bought."]} bg={INK} fg={ICE} accent={1} />
      </Sequence>
      <Sequence from={S6 + 25} durationInFrames={25}>
        <Hit lines={["Read-only."]} bg={MINT} fg={INK} small="Your card reads what you hold. That's it." />
      </Sequence>
      <Sequence from={S6 + 50} durationInFrames={S7 - S6 - 50}>
        <Hit lines={["It's a story.", "Play it."]} bg={ICE} fg={INK} accent={1} />
      </Sequence>
      <Sequence from={S7}>
        <End />
      </Sequence>

      <Audio src={staticFile("audio/launch.mp3")} volume={(x) => interpolate(x, [0, 3, TOTAL - 12, TOTAL], [0, 0.75, 0.75, 0], C)} />
      {sfx.map(([at, file, vol], i) => (
        <Sequence key={i} from={at}>
          <Audio src={staticFile(`audio/${file}.mp3`)} volume={vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const FrostLaunchComposition = () => (
  <Composition id="FrostLaunch" component={FrostLaunch} durationInFrames={TOTAL} fps={FPS} width={W} height={H} />
);
