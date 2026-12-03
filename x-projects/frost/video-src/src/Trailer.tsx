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
const GROT = "TArchivo";
const SERIF = "TSerif";
const MONO = "TPlex";

if (typeof document !== "undefined") {
  const h = delayRender("trailer-fonts");
  const faces = [
    new FontFace(GROT, `url(${staticFile("fonts/archivo-latin-standard-normal.woff2")})`, {
      weight: "100 900",
      stretch: "62% 125%",
    }),
    new FontFace(SERIF, `url(${staticFile("fonts/instrument-serif-latin-400-italic.woff2")})`, {
      style: "italic",
    }),
    new FontFace(SERIF, `url(${staticFile("fonts/instrument-serif-latin-400-normal.woff2")})`),
    new FontFace(MONO, `url(${staticFile("fonts/ibm-plex-mono-latin-400-normal.woff2")})`, { weight: "400" }),
    new FontFace(MONO, `url(${staticFile("fonts/ibm-plex-mono-latin-500-normal.woff2")})`, { weight: "500" }),
  ];
  Promise.all(faces.map((f) => (document.fonts.add(f), f.load()))).then(() => continueRender(h));
}

// ---------- look ----------
const W = 1920;
const H = 1080;
const FPS = 30;
const INK = "#030506";
const PAPER = "#E9ECE6";
const DIM = "#7C8783";
const MINT = "#6CF5BD";
const RED = "#E8303F";
const ICE = "#D6F6FF";

const C = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const out = Easing.bezier(0.22, 1, 0.36, 1);
const expo = Easing.bezier(0.87, 0, 0.13, 1);

const grot = (stretch: number, weight: number): React.CSSProperties => ({
  fontFamily: GROT,
  fontStretch: `${stretch}%`,
  fontWeight: weight,
});

// ---------- timeline ----------
const T_BREAK = 60;
const T_FLASH = 135;
const T_QDAY = 180;
const T_FREEZE = 240;
const T_FILES = 300;
const T_CARD = 405;
const T_LOGO = 495;
const TOTAL = 600;

const HEX = "0123456789abcdef";
const KEY = new Array(64)
  .fill(0)
  .map((_, i) => HEX[Math.floor(random(`k${i}`) * 16)])
  .join("");

// ---------- film layers ----------
const Grain: React.FC<{ o?: number }> = ({ o = 0.16 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ mixBlendMode: "overlay", opacity: o, pointerEvents: "none" }}>
      <svg width={W} height={H}>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="3" seed={f % 24} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};

const Dust: React.FC = () => {
  const f = useCurrentFrame();
  // a couple of specks / hairs per frame, like a scanned print
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {new Array(3).fill(0).map((_, i) => {
        if (random(`d${f}-${i}`) > 0.35) return null;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: random(`dx${f}-${i}`) * W,
              top: random(`dy${f}-${i}`) * H,
              width: 1 + random(`dw${f}-${i}`) * 3,
              height: 1 + random(`dh${f}-${i}`) * 14,
              background: "rgba(255,255,255,0.5)",
              transform: `rotate(${random(`dr${f}-${i}`) * 180}deg)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

const Vignette: React.FC = () => (
  <AbsoluteFill
    style={{ background: "radial-gradient(ellipse 75% 70% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.8) 100%)" }}
  />
);

// split a layer into RGB offsets for hits
const Chroma: React.FC<{ amount: number; children: React.ReactNode }> = ({ amount, children }) => {
  if (amount < 0.5) return <>{children}</>;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `translateX(${-amount}px)`, mixBlendMode: "screen", filter: "url(#r)" }}>
        {children}
      </AbsoluteFill>
      <AbsoluteFill style={{ transform: `translateX(${amount}px)`, mixBlendMode: "screen", filter: "url(#gb)" }}>
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const ChromaDefs: React.FC = () => (
  <svg width="0" height="0" style={{ position: "absolute" }}>
    <filter id="r">
      <feColorMatrix type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" />
    </filter>
    <filter id="gb">
      <feColorMatrix type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" />
    </filter>
  </svg>
);

const shakeAt = (f: number, hits: number[], power = 16, len = 10) => {
  let x = 0;
  let y = 0;
  for (const h of hits) {
    const t = f - h;
    if (t >= 0 && t < len) {
      const k = Math.pow(1 - t / len, 2) * power;
      x += (random(`shx${f}${h}`) - 0.5) * k;
      y += (random(`shy${f}${h}`) - 0.5) * k;
    }
  }
  // gate weave
  x += Math.sin(f * 0.7) * 0.6;
  y += Math.cos(f * 0.53) * 0.6;
  return `translate(${x}px, ${y}px)`;
};

// ---------- HUD on the letterbox ----------
const tc = (f: number) => {
  const s = Math.floor(f / FPS);
  const fr = f % FPS;
  return `01:00:${String(s).padStart(2, "0")}:${String(fr).padStart(2, "0")}`;
};

const Letterbox: React.FC<{ bar: number }> = ({ bar }) => {
  const f = useCurrentFrame();
  const small: React.CSSProperties = {
    fontFamily: MONO,
    fontSize: 17,
    letterSpacing: 2.5,
    color: DIM,
    position: "absolute",
    textTransform: "uppercase",
  };
  const after = f >= T_FREEZE;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: bar, background: "#000" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: bar, background: "#000" }} />
      <div style={{ ...small, left: 64, top: bar / 2 - 10 }}>
        FRST/TRL_v07 &nbsp;·&nbsp; {after ? "REEL 2" : "REEL 1"}
      </div>
      <div style={{ ...small, right: 64, top: bar / 2 - 10, color: PAPER, opacity: 0.75 }}>{tc(f)}</div>
      <div style={{ ...small, left: 64, bottom: bar / 2 - 10 }}>78°13′N 15°38′E &nbsp;·&nbsp; LONGYEARBYEN</div>
      <div style={{ ...small, right: 64, bottom: bar / 2 - 10 }}>
        {after ? (
          "CLEARANCE REQUIRED"
        ) : (
          <>
            <span style={{ color: RED, opacity: f % 30 < 18 ? 1 : 0.15 }}>●</span>&nbsp; REC
          </>
        )}
      </div>
    </AbsoluteFill>
  );
};

// ---------- backgrounds ----------
const Sky: React.FC<{ o: number }> = ({ o }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, #02070a 0%, #06131a 55%, #0b1d22 75%, #02050a 100%)" }} />
      {/* aurora curtain: many thin soft rays, irregular */}
      <AbsoluteFill style={{ filter: "blur(22px)", mixBlendMode: "screen" }}>
        {new Array(40).fill(0).map((_, i) => {
          const x = (i / 40) * 110 - 5 + Math.sin(i * 1.3) * 3;
          const wave = Math.sin(f * 0.02 + i * 0.45) * 28 + Math.sin(i * 0.9) * 40;
          const h = 340 + random(`rh${i}`) * 260;
          const a = (0.08 + random(`ra${i}`) * 0.22) * (0.75 + 0.25 * Math.sin(f * 0.05 + i));
          const hue = random(`rc${i}`) > 0.85 ? "120,200,255" : "90,240,170";
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: `${x}%`,
                top: 120 + wave,
                width: 18 + random(`rw${i}`) * 40,
                height: h,
                background: `linear-gradient(to bottom, rgba(${hue},0), rgba(${hue},${a}) 70%, rgba(${hue},0))`,
              }}
            />
          );
        })}
      </AbsoluteFill>
      {/* stars */}
      {new Array(90).fill(0).map((_, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: random(`sx${i}`) * W,
            top: random(`sy${i}`) * 520,
            width: random(`ss${i}`) > 0.9 ? 2 : 1,
            height: random(`ss${i}`) > 0.9 ? 2 : 1,
            background: "#fff",
            opacity: 0.25 + 0.5 * Math.abs(Math.sin(f * 0.04 + i * 2.1)),
          }}
        />
      ))}
      {/* Svalbard ridge */}
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <linearGradient id="ridge" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0d1a1d" />
            <stop offset="1" stopColor="#020405" />
          </linearGradient>
        </defs>
        <path
          d="M0 760 L120 700 L210 728 L330 640 L410 690 L520 610 L600 660 L690 630 L760 680 L880 590 L990 670 L1080 650 L1170 700 L1290 620 L1380 668 L1470 640 L1580 700 L1700 655 L1800 690 L1920 660 L1920 1080 L0 1080 Z"
          fill="url(#ridge)"
        />
        <path
          d="M330 640 L360 662 L345 680 M520 610 L548 640 L530 655 M880 590 L905 615 L892 632 M1290 620 L1312 646"
          stroke="rgba(214,246,255,0.25)"
          strokeWidth="2"
          fill="none"
        />
        <path d="M0 820 L260 790 L520 830 L900 800 L1250 835 L1600 805 L1920 830 L1920 1080 L0 1080 Z" fill="#010203" />
      </svg>
    </AbsoluteFill>
  );
};

// ---------- scenes ----------

// 1. the key, macro, drifting
const SKey: React.FC = () => {
  const f = useCurrentFrame();
  const drift = interpolate(f, [0, 60], [80, -140]);
  const words = ["One", "secret"];
  return (
    <AbsoluteFill style={{ background: INK }}>
      {/* out-of-focus key behind */}
      <div
        style={{
          position: "absolute",
          top: 250,
          left: drift - 300,
          fontFamily: MONO,
          fontSize: 230,
          color: MINT,
          opacity: 0.12,
          filter: "blur(10px)",
          whiteSpace: "nowrap",
        }}
      >
        {KEY.slice(20, 44)}
      </div>
      {/* in-focus key line */}
      <div
        style={{
          position: "absolute",
          top: 520,
          left: drift + 140,
          fontFamily: MONO,
          fontWeight: 500,
          fontSize: 96,
          color: MINT,
          whiteSpace: "nowrap",
          letterSpacing: -1,
          textShadow: "0 0 24px rgba(108,245,189,0.35)",
        }}
      >
        {KEY.slice(0, Math.floor(interpolate(f, [2, 26], [0, 40], C)))}
        <span style={{ opacity: f % 10 < 5 ? 1 : 0 }}>_</span>
      </div>
      <div style={{ position: "absolute", top: 470, left: 160, fontFamily: MONO, fontSize: 20, color: DIM, letterSpacing: 4 }}>
        secp256k1 &nbsp;/&nbsp; PRIVATE KEY &nbsp;/&nbsp; 256 BIT
      </div>
      {/* hard cut words */}
      <div style={{ position: "absolute", left: 160, top: 690, display: "flex", alignItems: "baseline", gap: 26 }}>
        {words.map((w, i) =>
          f >= 30 + i * 6 ? (
            <span key={w} style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 128, color: PAPER, lineHeight: 1 }}>
              {w}
            </span>
          ) : null,
        )}
        {f >= 44 ? (
          <span style={{ ...grot(100, 400), fontSize: 52, color: PAPER, marginLeft: 10 }}>
            guards everything you own.
          </span>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

// 2. Shor breaks it
const SBreak: React.FC = () => {
  const f = useCurrentFrame();
  const p = interpolate(f, [4, 54], [0, 1], { ...C, easing: Easing.in(Easing.quad) });
  const cracked = Math.floor(p * 40);
  const broken = f >= 57;
  const redFlash = f >= 57 && f < 60;
  return (
    <AbsoluteFill style={{ background: redFlash ? RED : INK }}>
      {!redFlash && (
        <>
          <div style={{ position: "absolute", top: 300, left: 160, right: 160 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 20, letterSpacing: 4, color: broken ? RED : DIM }}>
              <span>{broken ? "KEY RECOVERED" : "RUNNING SHOR(N)"}</span>
              <span>{(p * 100).toFixed(1)}%</span>
            </div>
            <div style={{ height: 2, background: "rgba(255,255,255,0.12)", marginTop: 14 }}>
              <div style={{ height: 2, width: `${p * 100}%`, background: broken ? RED : PAPER }} />
            </div>
          </div>
          <div
            style={{
              position: "absolute",
              top: 380,
              left: 160,
              fontFamily: MONO,
              fontWeight: 500,
              fontSize: 96,
              whiteSpace: "nowrap",
              letterSpacing: -1,
            }}
          >
            {KEY.slice(0, 40)
              .split("")
              .map((c, i) => {
                const isCr = i < cracked;
                const scr = !isCr && i < cracked + 6;
                return (
                  <span key={i} style={{ color: isCr ? RED : scr ? PAPER : MINT }}>
                    {scr ? HEX[Math.floor(random(`s${i}${f}`) * 16)] : c}
                  </span>
                );
              })}
          </div>
          <div style={{ position: "absolute", left: 160, top: 600 }}>
            {f >= 12 && (
              <div style={{ ...grot(125, 800), fontSize: 64, color: PAPER, letterSpacing: 6, textTransform: "uppercase" }}>
                A quantum computer
              </div>
            )}
            {f >= 24 && (
              <div
                style={{
                  fontFamily: SERIF,
                  fontStyle: "italic",
                  fontSize: 200,
                  lineHeight: 1,
                  color: broken ? RED : PAPER,
                  marginTop: 6,
                }}
              >
                reads it.
              </div>
            )}
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};

// 3. hammer words, each with its own layout
const SWord: React.FC<{ kind: 0 | 1 | 2 }> = ({ kind }) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, 15], [1.06, 1]);
  const slice = f >= 6 && f < 10;
  const red = f >= 6;
  const color = red ? RED : PAPER;
  const label = (
    <div
      style={{
        fontFamily: MONO,
        fontSize: 22,
        letterSpacing: 5,
        color: RED,
        border: `1px solid ${RED}`,
        padding: "6px 12px",
        display: "inline-block",
        opacity: red ? 1 : 0,
      }}
    >
      ECDSA · BROKEN
    </div>
  );
  const sliced = (node: React.ReactNode) => (
    <div style={{ position: "relative" }}>
      <div style={{ clipPath: "inset(0 0 52% 0)", transform: slice ? "translateX(-34px)" : "none" }}>{node}</div>
      <div style={{ clipPath: "inset(48% 0 0 0)", transform: slice ? "translateX(34px)" : "none", position: "absolute", inset: 0 }}>
        {node}
      </div>
    </div>
  );
  if (kind === 0)
    return (
      <AbsoluteFill style={{ background: INK, justifyContent: "center", paddingLeft: 110, transform: `scale(${z})` }}>
        {sliced(<div style={{ ...grot(62, 900), fontSize: 400, lineHeight: 0.85, color, letterSpacing: -6 }}>BITCOIN</div>)}
        <div style={{ marginTop: 30, marginLeft: 10 }}>{label}</div>
      </AbsoluteFill>
    );
  if (kind === 1)
    return (
      <AbsoluteFill style={{ background: INK, justifyContent: "center", alignItems: "flex-end", paddingRight: 110, transform: `scale(${z})` }}>
        {sliced(<div style={{ ...grot(62, 900), fontSize: 340, lineHeight: 0.85, color, letterSpacing: -6 }}>ETHEREUM</div>)}
        <div style={{ marginTop: 30 }}>{label}</div>
      </AbsoluteFill>
    );
  return (
    <AbsoluteFill style={{ background: red ? RED : INK, justifyContent: "center", alignItems: "center", transform: `scale(${z})` }}>
      <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 190, color: red ? INK : PAPER, lineHeight: 0.8 }}>your</div>
      <div style={{ ...grot(125, 900), fontSize: 300, color: red ? INK : PAPER, lineHeight: 0.9, letterSpacing: -4 }}>WALLET</div>
    </AbsoluteFill>
  );
};

// 4. Q-day
const SQDay: React.FC = () => {
  const f = useCurrentFrame();
  const settle = f > 40;
  const d = (i: number) => (settle ? "—" : String(Math.floor(random(`q${i}-${Math.floor(f / 2)}`) * 10)));
  const frost = interpolate(f, [30, 60], [0, 1], C);
  return (
    <AbsoluteFill style={{ background: INK }}>
      <div style={{ position: "absolute", left: 160, top: 300, fontFamily: MONO, fontSize: 22, letterSpacing: 6, color: DIM }}>
        Q-DAY &nbsp;/&nbsp; ESTIMATED ARRIVAL
      </div>
      <div style={{ position: "absolute", left: 150, top: 340, fontFamily: MONO, fontWeight: 500, fontSize: 210, color: PAPER, letterSpacing: -4 }}>
        {`${d(0)}${d(1)}.${d(2)}${d(3)}.${d(4)}${d(5)}${d(6)}${d(7)}`}
      </div>
      {f >= 14 && (
        <div style={{ position: "absolute", left: 160, top: 640, fontFamily: SERIF, fontStyle: "italic", fontSize: 140, color: PAPER }}>
          Nobody knows when.
        </div>
      )}
      {/* frost creeping in from the edges before the hit */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 70% 65% at 50% 50%, rgba(214,246,255,0) ${80 - frost * 30}%, rgba(214,246,255,${0.55 * frost}) 100%)`,
          filter: "blur(6px)",
        }}
      />
    </AbsoluteFill>
  );
};

// 5. freeze -> THIS DECEMBER
const SDecember: React.FC = () => {
  const f = useCurrentFrame();
  const flash = interpolate(f, [0, 1, 9], [1, 1, 0], C);
  const track = interpolate(f, [0, 60], [70, 34], { ...C, easing: out });
  const push = interpolate(f, [0, 60], [1.04, 1]);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${push})` }}>
        <Sky o={1} />
      </AbsoluteFill>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 120 }}>
        <div style={{ ...grot(125, 300), fontSize: 120, color: PAPER, letterSpacing: track, marginRight: -track }}>
          THIS DECEMBER
        </div>
        <div style={{ fontFamily: MONO, fontSize: 22, letterSpacing: 8, color: DIM, marginTop: 26, opacity: f > 20 ? 1 : 0 }}>
          DEC 01 — DEC 12
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: ICE, opacity: flash }} />
    </AbsoluteFill>
  );
};

const FILES = [
  "THE COLD ROOM",
  "INCIDENT 0001",
  "L1 CRYO-LATTICE SHELL",
  "SEALED",
  "SEALED",
  "SEALED",
  "SEALED",
  "SEALED",
  "SEALED",
  "SEALED",
  "SEALED",
  "SEALED",
];

// 6. files: giant counter + dossier list
const SFiles: React.FC = () => {
  const f = useCurrentFrame();
  const n = Math.min(12, 1 + Math.floor(interpolate(f, [6, 60], [0, 11.99], C)));
  return (
    <AbsoluteFill>
      <Sky o={0.55} />
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(3,5,6,0.95) 0%, rgba(3,5,6,0.6) 55%, rgba(3,5,6,0.85) 100%)" }} />
      <div
        style={{
          position: "absolute",
          left: 90,
          top: 140,
          ...grot(62, 900),
          fontSize: 760,
          lineHeight: 0.8,
          color: PAPER,
          letterSpacing: -20,
        }}
      >
        {String(n).padStart(2, "0")}
      </div>
      <div style={{ position: "absolute", left: 110, bottom: 190, fontFamily: MONO, fontSize: 22, letterSpacing: 6, color: DIM }}>
        / 12 FILES &nbsp;·&nbsp; ONE OPENS EACH NIGHT
      </div>
      <div style={{ position: "absolute", left: 1010, top: 210, width: 800 }}>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 92, color: PAPER, lineHeight: 1 }}>Twelve files.</div>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 92, color: DIM, lineHeight: 1, marginBottom: 34 }}>
          One a night.
        </div>
        {FILES.slice(0, n).map((t, i) => {
          const open = i < 3;
          const isNew = i === n - 1 && f < 62;
          return (
            <div
              key={i}
              style={{
                display: "flex",
                gap: 26,
                fontFamily: MONO,
                fontSize: 24,
                letterSpacing: 2,
                padding: "6px 0",
                borderBottom: "1px solid rgba(255,255,255,0.08)",
                color: open ? PAPER : "#4b5552",
                background: isNew ? "rgba(255,255,255,0.06)" : "transparent",
              }}
            >
              <span style={{ width: 40 }}>{String(i + 1).padStart(2, "0")}</span>
              <span style={{ flex: 1 }}>{t}</span>
              <span style={{ color: open ? MINT : "#4b5552" }}>{open ? "OPEN" : i === 3 ? "TONIGHT" : `DEC ${String(i + 1).padStart(2, "0")}`}</span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// 7. clearance card, physical
const SCard: React.FC = () => {
  const f = useCurrentFrame();
  const ry = interpolate(f, [0, 90], [-34, -14], { easing: out });
  const rx = interpolate(f, [0, 90], [16, 8]);
  const ty = interpolate(f, [0, 20], [60, 0], { ...C, easing: out });
  const sheen = interpolate(f, [10, 70], [-40, 140], C);
  const lvl = f >= 60 ? 2 : 1;
  return (
    <AbsoluteFill style={{ background: INK }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 40% 55% at 70% 50%, rgba(108,245,189,0.10), rgba(0,0,0,0) 70%)" }} />
      <div style={{ position: "absolute", left: 160, top: 330 }}>
        {f >= 4 && (
          <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 120, color: PAPER, lineHeight: 1 }}>
            Clearance is issued,
          </div>
        )}
        {f >= 16 && (
          <div style={{ ...grot(125, 800), fontSize: 92, color: PAPER, letterSpacing: 4, marginTop: 10 }}>NOT BOUGHT.</div>
        )}
        {f >= 62 && (
          <div style={{ fontFamily: MONO, fontSize: 24, color: DIM, letterSpacing: 3, marginTop: 50 }}>
            HOLD <span style={{ color: MINT }}>$FROST</span> → RAISE YOUR LEVEL
          </div>
        )}
      </div>
      <div style={{ position: "absolute", left: 1080, top: 290, perspective: 1600 }}>
        <div
          style={{
            width: 680,
            height: 430,
            transform: `translateY(${ty}px) rotateY(${ry}deg) rotateX(${rx}deg)`,
            borderRadius: 8,
            background: "linear-gradient(145deg, #141b1b 0%, #0a0f10 55%, #10221c 100%)",
            border: "1px solid rgba(255,255,255,0.10)",
            boxShadow: "0 60px 120px rgba(0,0,0,0.7), 0 0 0 1px rgba(0,0,0,0.6)",
            position: "relative",
            overflow: "hidden",
            padding: "34px 40px",
            boxSizing: "border-box",
          }}
        >
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 4, background: MINT }} />
          <div
            style={{
              position: "absolute",
              top: -100,
              bottom: -100,
              left: `${sheen}%`,
              width: 180,
              transform: "rotate(18deg)",
              background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(190,255,230,0.16), rgba(255,255,255,0))",
            }}
          />
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <LogoMark size={38} />
            <span style={{ ...grot(125, 700), fontSize: 22, letterSpacing: 8, color: PAPER }}>FROST</span>
            <span style={{ flex: 1 }} />
            <span style={{ fontFamily: MONO, fontSize: 14, letterSpacing: 3, color: DIM }}>CLEARANCE CREDENTIAL</span>
          </div>
          <div style={{ fontFamily: MONO, fontSize: 14, letterSpacing: 4, color: DIM, marginTop: 52 }}>OPERATIVE</div>
          <div style={{ fontFamily: MONO, fontWeight: 500, fontSize: 52, color: PAPER, marginTop: 4 }}>@you</div>
          <div style={{ display: "flex", gap: 70, marginTop: 40 }}>
            <div>
              <div style={{ fontFamily: MONO, fontSize: 14, letterSpacing: 4, color: DIM }}>LEVEL</div>
              <div style={{ ...grot(100, 600), fontSize: 46, color: MINT, marginTop: 2 }}>CRYO-{lvl}</div>
            </div>
            <div>
              <div style={{ fontFamily: MONO, fontSize: 14, letterSpacing: 4, color: DIM }}>SNOWFLAKE ID</div>
              <div style={{ fontFamily: MONO, fontSize: 32, color: PAPER, marginTop: 10 }}>D6D8-78F2</div>
            </div>
          </div>
          <div style={{ position: "absolute", right: 40, bottom: 30, fontFamily: MONO, fontSize: 12, letterSpacing: 3, color: DIM }}>
            SCAN TO VERIFY
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const LogoMark: React.FC<{ size: number; color?: string; glow?: number }> = ({ size, color = MINT, glow = 0 }) => (
  <svg width={size} height={size * 0.82} viewBox="0 0 100 82" style={{ filter: glow ? `drop-shadow(0 0 ${glow}px ${color})` : undefined }}>
    <path d="M22 0 H100 L86 20 H8 Z" fill={color} />
    <path d="M14 31 H78 L64 51 H0 Z" fill={color} />
    <path d="M14 62 H48 L34 82 H0 Z" fill={color} />
  </svg>
);

// 8. end title
const SLogo: React.FC = () => {
  const f = useCurrentFrame();
  const flash = interpolate(f, [0, 2, 8], [0.9, 0.6, 0], C);
  const bars = [0, 1, 2].map((i) => interpolate(f, [2 + i * 3, 12 + i * 3], [0, 1], { ...C, easing: expo }));
  const track = interpolate(f, [0, 90], [40, 22], { ...C, easing: out });
  const end = f >= 98;
  return (
    <AbsoluteFill style={{ background: INK }}>
      {!end && (
        <>
          <Sky o={0.5} />
          <AbsoluteFill style={{ background: "rgba(3,5,6,0.55)" }} />
          <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 80 }}>
            <svg width={150} height={123} viewBox="0 0 100 82" style={{ filter: `drop-shadow(0 0 18px ${MINT}88)` }}>
              <path d="M22 0 H100 L86 20 H8 Z" fill={MINT} style={{ clipPath: `inset(0 ${100 - bars[0] * 100}% 0 0)` }} />
              <path d="M14 31 H78 L64 51 H0 Z" fill={MINT} style={{ clipPath: `inset(0 ${100 - bars[1] * 100}% 0 0)` }} />
              <path d="M14 62 H48 L34 82 H0 Z" fill={MINT} style={{ clipPath: `inset(0 ${100 - bars[2] * 100}% 0 0)` }} />
            </svg>
            {f >= 12 && (
              <div style={{ ...grot(125, 900), fontSize: 150, color: PAPER, letterSpacing: track, marginRight: -track, marginTop: 34 }}>
                FROST
              </div>
            )}
            {f >= 22 && (
              <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 52, color: PAPER, marginTop: 6 }}>
                Freeze the quantum threat.
              </div>
            )}
            {f >= 40 && (
              <div style={{ fontFamily: MONO, fontSize: 22, letterSpacing: 6, color: MINT, marginTop: 50 }}>
                FILE 04 UNSEALS TONIGHT &nbsp;·&nbsp; @FROSTLZERO
              </div>
            )}
          </AbsoluteFill>
        </>
      )}
      <AbsoluteFill style={{ background: ICE, opacity: flash }} />
    </AbsoluteFill>
  );
};

// ---------- audio ----------
const sfx: [number, string, number][] = [
  [2, "type", 0.45],
  [30, "hit", 0.35],
  [T_BREAK, "data", 0.5],
  [T_BREAK + 57, "alarm", 0.5],
  [T_BREAK + 57, "hit", 0.6],
  [T_FLASH, "hit", 0.75],
  [T_FLASH + 6, "glitch", 0.4],
  [T_FLASH + 15, "hit", 0.75],
  [T_FLASH + 21, "glitch", 0.4],
  [T_FLASH + 30, "hit", 0.85],
  [T_QDAY, "glitch", 0.45],
  [T_FREEZE - 30, "riser", 0.7],
  [T_FREEZE, "freeze", 0.9],
  [T_FREEZE, "impact", 0.9],
  ...new Array(11).fill(0).map((_, i) => [T_FILES + 6 + i * 5, "tick", 0.4] as [number, string, number]),
  [T_CARD - 6, "whoosh", 0.55],
  [T_CARD + 60, "lvl", 0.5],
  [T_LOGO - 6, "whoosh", 0.55],
  [T_LOGO, "impact", 0.9],
];

const hits = [T_BREAK + 57, T_FLASH, T_FLASH + 15, T_FLASH + 30, T_FREEZE, T_LOGO];

export const FrostTrailer: React.FC = () => {
  const f = useCurrentFrame();
  const bar = f < T_FREEZE ? 150 : interpolate(f, [T_FREEZE, T_FREEZE + 18], [150, 96], { ...C, easing: out });
  let chroma = 0;
  for (const h of hits) if (f >= h) chroma += interpolate(f - h, [0, 8], [12, 0], C);
  const flicker = 1 + (random(`fl${f}`) - 0.5) * 0.04;
  const scenes = (
    <>
      <Sequence durationInFrames={T_BREAK}>
        <SKey />
      </Sequence>
      <Sequence from={T_BREAK} durationInFrames={T_FLASH - T_BREAK}>
        <SBreak />
      </Sequence>
      <Sequence from={T_FLASH} durationInFrames={15}>
        <SWord kind={0} />
      </Sequence>
      <Sequence from={T_FLASH + 15} durationInFrames={15}>
        <SWord kind={1} />
      </Sequence>
      <Sequence from={T_FLASH + 30} durationInFrames={15}>
        <SWord kind={2} />
      </Sequence>
      <Sequence from={T_QDAY} durationInFrames={T_FREEZE - T_QDAY}>
        <SQDay />
      </Sequence>
      <Sequence from={T_FREEZE} durationInFrames={T_FILES - T_FREEZE}>
        <SDecember />
      </Sequence>
      <Sequence from={T_FILES} durationInFrames={T_CARD - T_FILES}>
        <SFiles />
      </Sequence>
      <Sequence from={T_CARD} durationInFrames={T_LOGO - T_CARD}>
        <SCard />
      </Sequence>
      <Sequence from={T_LOGO}>
        <SLogo />
      </Sequence>
    </>
  );
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <ChromaDefs />
      <AbsoluteFill style={{ transform: shakeAt(f, hits), filter: `brightness(${flicker}) contrast(1.06)` }}>
        {scenes}
        <Chroma amount={chroma}>{scenes}</Chroma>
      </AbsoluteFill>
      <Vignette />
      <Grain />
      <Dust />
      <Letterbox bar={bar} />

      <Audio src={staticFile("audio/tension.mp3")} volume={(x) => interpolate(x, [0, 8, T_FREEZE - 3, T_FREEZE], [0, 0.65, 0.65, 0], C)} />
      <Sequence from={T_FREEZE}>
        <Audio src={staticFile("audio/payoff.mp3")} volume={(x) => interpolate(x, [0, 3, TOTAL - T_FREEZE - 15, TOTAL - T_FREEZE], [0, 0.7, 0.7, 0], C)} />
      </Sequence>
      {sfx.map(([at, file, vol], i) => (
        <Sequence key={i} from={at}>
          <Audio src={staticFile(`audio/${file}.mp3`)} volume={vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const FrostTrailerComposition = () => (
  <Composition id="FrostTrailer" component={FrostTrailer} durationInFrames={TOTAL} fps={FPS} width={W} height={H} />
);
