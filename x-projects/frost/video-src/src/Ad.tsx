import React from "react";
import {
  AbsoluteFill,
  Composition,
  Easing,
  Sequence,
  interpolate,
  random,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { Audio } from "@remotion/media";

const saira = "FrostSaira";
const mono = "FrostMono";
const MINT = "#5DFDB4";
const RED = "#FF3B4E";
const BG = "#05090a";
const TEXT = "#EEF3F1";
const GREY = "#8F9C98";
const ICE = "#BFF3FF";
const FPS = 30;
const W = 1080;
const H = 1080;

const ease = Easing.bezier(0.16, 1, 0.3, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ---------- timeline (frames) ----------
const T_KEY = 0; // private key
const T_BREAK = 60; // decrypt -> broken
const T_FLASH = 135; // BITCOIN / ETHEREUM / YOUR WALLET
const T_QDAY = 180; // Q-DAY unknown
const T_FREEZE = 240; // freeze hit
const T_FILES = 300; // 12 files
const T_CARD = 405; // clearance card
const T_LOGO = 495; // logo
const TOTAL = 600;

const HEX = "0123456789abcdef";
const hexLine = (seed: string, len: number, frame: number, scramble: boolean) =>
  new Array(len)
    .fill(0)
    .map((_, i) =>
      HEX[Math.floor(random(`${seed}-${i}-${scramble ? frame : 0}`) * 16)],
    )
    .join("");

const shake = (frame: number, at: number, power = 18, len = 12) => {
  const t = frame - at;
  if (t < 0 || t > len) return "translate(0,0)";
  const k = (1 - t / len) * power;
  return `translate(${(random(`sx${frame}`) - 0.5) * k}px, ${(random(`sy${frame}`) - 0.5) * k}px)`;
};

const Logo: React.FC<{ size: number; glow?: number; color?: string }> = ({
  size,
  glow = 1,
  color = MINT,
}) => (
  <svg
    width={size}
    height={size * 0.82}
    viewBox="0 0 100 82"
    style={{ filter: `drop-shadow(0 0 ${16 * glow}px ${color})` }}
  >
    <path d="M22 0 H100 L86 20 H8 Z" fill={color} />
    <path d="M14 31 H78 L64 51 H0 Z" fill={color} />
    <path d="M14 62 H48 L34 82 H0 Z" fill={color} />
  </svg>
);

const Aurora: React.FC<{ intensity: number }> = ({ intensity }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ opacity: intensity }}>
      {new Array(16).fill(0).map((_, i) => {
        const x = random(`ax${i}`) * 100;
        const w = 20 + random(`aw${i}`) * 90;
        const base = 0.15 + random(`ao${i}`) * 0.4;
        const fl = base * (0.6 + 0.4 * Math.sin(frame * (0.03 + random(`as${i}`) * 0.05) + i));
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `calc(${x}% + ${Math.sin(frame * 0.012 + i) * 14}px)`,
              top: 0,
              width: w,
              height: "80%",
              background: `linear-gradient(to bottom, rgba(93,253,180,0) 0%, rgba(60,220,150,${fl}) 55%, rgba(93,253,180,0) 100%)`,
              filter: "blur(18px)",
            }}
          />
        );
      })}
      <div
        style={{
          position: "absolute",
          left: "-20%",
          width: "140%",
          top: "72%",
          height: 900,
          borderRadius: "50%",
          background: BG,
          boxShadow: "0 -30px 90px rgba(93,253,180,0.2)",
        }}
      />
    </AbsoluteFill>
  );
};

const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "overlay", opacity: 0.1 }}>
      <svg width={W} height={H}>
        <filter id="n">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 20} />
        </filter>
        <rect width="100%" height="100%" filter="url(#n)" />
      </svg>
    </AbsoluteFill>
  );
};

const Vignette: React.FC = () => (
  <AbsoluteFill
    style={{
      background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(0,0,0,0.75) 100%)",
    }}
  />
);

const glitchText = (frame: number, on: boolean): React.CSSProperties =>
  on
    ? {
        textShadow: `${(random(`g1${frame}`) - 0.5) * 16}px 0 ${RED}, ${(random(`g2${frame}`) - 0.5) * 16}px 0 #29e7ff`,
        transform: `translateX(${(random(`g3${frame}`) - 0.5) * 10}px)`,
      }
    : {};

// ---------- scenes ----------

const SceneKey: React.FC = () => {
  const f = useCurrentFrame();
  const line1 = "> wallet.sign(tx)";
  const typed = line1.slice(0, Math.floor(interpolate(f, [4, 22], [0, line1.length], clamp)));
  const keyReveal = interpolate(f, [22, 40], [0, 64], clamp);
  const key = hexLine("pk", 64, f, false);
  return (
    <AbsoluteFill style={{ padding: "0 90px", justifyContent: "center" }}>
      <div style={{ fontFamily: mono, fontSize: 34, color: GREY }}>
        {typed}
        <span style={{ opacity: f % 16 < 8 ? 1 : 0 }}>▍</span>
      </div>
      <div style={{ fontFamily: mono, fontSize: 30, color: GREY, marginTop: 40, letterSpacing: 4 }}>
        PRIVATE KEY
      </div>
      <div
        style={{
          fontFamily: mono,
          fontSize: 50,
          color: MINT,
          marginTop: 14,
          wordBreak: "break-all",
          lineHeight: 1.3,
          textShadow: `0 0 18px ${MINT}66`,
        }}
      >
        {key.slice(0, Math.floor(keyReveal))}
      </div>
      <div
        style={{
          fontFamily: saira,
          fontWeight: 700,
          fontSize: 54,
          color: TEXT,
          marginTop: 50,
          opacity: interpolate(f, [38, 48], [0, 1], clamp),
        }}
      >
        One secret guards everything you own.
      </div>
    </AbsoluteFill>
  );
};

const SceneBreak: React.FC = () => {
  const f = useCurrentFrame();
  const progress = interpolate(f, [5, 55], [0, 64], clamp);
  const key = hexLine("pk", 64, 0, false);
  const chars = key.split("").map((c, i) => {
    const cracked = i < progress;
    const scrambling = !cracked && i < progress + 8;
    const ch = scrambling ? HEX[Math.floor(random(`sc${i}-${f}`) * 16)] : c;
    return (
      <span key={i} style={{ color: cracked ? RED : scrambling ? TEXT : MINT }}>
        {ch}
      </span>
    );
  });
  const broken = f > 56;
  return (
    <AbsoluteFill style={{ padding: "0 90px", justifyContent: "center", transform: shake(f, 57, 24, 14) }}>
      <div style={{ fontFamily: mono, fontSize: 30, color: RED, letterSpacing: 4, ...glitchText(f, f % 7 < 2) }}>
        {broken ? "■ KEY RECOVERED" : `■ SHOR'S ALGORITHM · ${Math.floor((progress / 64) * 100)}%`}
      </div>
      <div
        style={{
          fontFamily: mono,
          fontSize: 50,
          marginTop: 14,
          wordBreak: "break-all",
          lineHeight: 1.3,
          ...glitchText(f, broken && f % 4 < 2),
        }}
      >
        {chars}
      </div>
      <div
        style={{
          fontFamily: saira,
          fontWeight: 800,
          fontSize: 96,
          color: TEXT,
          marginTop: 40,
          textTransform: "uppercase",
          lineHeight: 1,
          opacity: interpolate(f, [14, 22], [0, 1], clamp),
        }}
      >
        A quantum computer
        <br />
        <span style={{ color: broken ? RED : GREY }}>reads it.</span>
      </div>
    </AbsoluteFill>
  );
};

const FlashWord: React.FC<{ word: string; dur: number }> = ({ word, dur }) => {
  const f = useCurrentFrame();
  const scale = interpolate(f, [0, 6], [1.35, 1], { ...clamp, easing: ease });
  const strike = interpolate(f, [5, 10], [0, 100], clamp);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: f < dur ? 1 : 0 }}>
      <div style={{ position: "relative", transform: `scale(${scale})` }}>
        <div
          style={{
            fontFamily: saira,
            fontWeight: 800,
            fontSize: 150,
            color: TEXT,
            letterSpacing: 4,
            ...glitchText(f, f < 4),
          }}
        >
          {word}
        </div>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: "52%",
            height: 14,
            width: `${strike}%`,
            background: RED,
            boxShadow: `0 0 20px ${RED}`,
          }}
        />
      </div>
      <div
        style={{
          fontFamily: mono,
          fontSize: 34,
          color: RED,
          letterSpacing: 8,
          marginTop: 30,
          opacity: f > 8 ? 1 : 0,
        }}
      >
        BROKEN
      </div>
    </AbsoluteFill>
  );
};

const SceneQDay: React.FC = () => {
  const f = useCurrentFrame();
  const digit = (i: number) =>
    f > 50 ? "?" : String(Math.floor(random(`q${i}-${Math.floor(f / 2)}`) * 10));
  const segs = [0, 1, 2, 3].map((g) => `${digit(g * 2)}${digit(g * 2 + 1)}`);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", textAlign: "center" }}>
      <div style={{ fontFamily: mono, fontSize: 34, color: GREY, letterSpacing: 10 }}>Q-DAY</div>
      <div
        style={{
          fontFamily: mono,
          fontSize: 130,
          color: TEXT,
          marginTop: 20,
          ...glitchText(f, f % 9 < 2),
        }}
      >
        {segs.join(":")}
      </div>
      <div
        style={{
          fontFamily: saira,
          fontWeight: 800,
          fontSize: 92,
          color: TEXT,
          marginTop: 50,
          textTransform: "uppercase",
          opacity: interpolate(f, [14, 22], [0, 1], clamp),
        }}
      >
        Nobody knows when.
      </div>
    </AbsoluteFill>
  );
};

const Frost: React.FC<{ amount: number }> = ({ amount }) => {
  // crystals growing from the edges
  const cracks = new Array(18).fill(0).map((_, i) => {
    const side = i % 4;
    const p = random(`c${i}`) * 100;
    const len = (70 + random(`cl${i}`) * 160) * amount;
    const ang = (random(`ca${i}`) - 0.5) * 70;
    const pos: React.CSSProperties =
      side === 0
        ? { left: `${p}%`, top: 0, transform: `rotate(${90 + ang}deg)` }
        : side === 1
          ? { left: `${p}%`, bottom: 0, transform: `rotate(${-90 + ang}deg)` }
          : side === 2
            ? { top: `${p}%`, left: 0, transform: `rotate(${ang}deg)` }
            : { top: `${p}%`, right: 0, transform: `rotate(${180 + ang}deg)` };
    return (
      <div
        key={i}
        style={{
          position: "absolute",
          width: len,
          height: 2,
          transformOrigin: side === 3 ? "right center" : "left center",
          background: `linear-gradient(to right, ${ICE}, rgba(191,243,255,0))`,
          boxShadow: `0 0 8px ${ICE}`,
          ...pos,
          ...(side === 3 ? { transformOrigin: "left center", right: undefined, left: "100%" } : {}),
        }}
      />
    );
  });
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at center, rgba(191,243,255,0) ${70 - amount * 25}%, rgba(191,243,255,${0.35 * amount}) 100%)`,
        }}
      />
      {cracks}
    </AbsoluteFill>
  );
};

const SceneDecember: React.FC = () => {
  const f = useCurrentFrame();
  const flash = interpolate(f, [0, 2, 8], [1, 0.9, 0], clamp);
  const s = interpolate(f, [0, 30], [1.12, 1], { ...clamp, easing: ease });
  return (
    <AbsoluteFill style={{ transform: shake(f, 0, 30, 16) }}>
      <Aurora intensity={interpolate(f, [0, 20], [0, 1], clamp)} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", textAlign: "center" }}>
        <div
          style={{
            fontFamily: saira,
            fontWeight: 800,
            fontSize: 140,
            color: TEXT,
            letterSpacing: 6,
            transform: `scale(${s})`,
            textShadow: `0 0 40px ${ICE}55`,
          }}
        >
          THIS
          <br />
          DECEMBER
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: ICE, opacity: flash }} />
    </AbsoluteFill>
  );
};

const SceneFiles: React.FC = () => {
  const f = useCurrentFrame();
  const cards = new Array(12).fill(0).map((_, i) => {
    const at = 8 + i * 4;
    const t = interpolate(f, [at, at + 6], [0, 1], { ...clamp, easing: ease });
    const open = i < 3;
    return (
      <div
        key={i}
        style={{
          width: 200,
          height: 150,
          borderRadius: 16,
          border: `1px solid ${open ? MINT : "rgba(255,255,255,0.15)"}`,
          background: open ? "rgba(93,253,180,0.08)" : "rgba(255,255,255,0.03)",
          padding: 20,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          opacity: t,
          transform: `translateY(${(1 - t) * -60}px) scale(${1.2 - 0.2 * t})`,
          boxShadow: open ? `0 0 30px ${MINT}33` : "none",
        }}
      >
        <div style={{ fontFamily: saira, fontWeight: 700, fontSize: 48, color: open ? TEXT : "#56635f" }}>
          {String(i + 1).padStart(2, "0")}
        </div>
        <div style={{ fontFamily: mono, fontSize: 20, letterSpacing: 3, color: open ? MINT : "#56635f" }}>
          {open ? "OPEN" : "SEALED"}
        </div>
      </div>
    );
  });
  return (
    <AbsoluteFill style={{ padding: "0 90px", justifyContent: "center" }}>
      <Aurora intensity={0.7} />
      <div style={{ position: "relative" }}>
        <div style={{ fontFamily: saira, fontWeight: 800, fontSize: 104, color: TEXT, lineHeight: 1 }}>
          TWELVE FILES.
        </div>
        <div style={{ fontFamily: saira, fontWeight: 800, fontSize: 104, color: GREY, lineHeight: 1 }}>
          ONE A NIGHT.
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 20, marginTop: 50 }}>{cards}</div>
      </div>
    </AbsoluteFill>
  );
};

const SceneCard: React.FC = () => {
  const f = useCurrentFrame();
  const rot = interpolate(f, [0, 24], [75, 0], { ...clamp, easing: ease });
  const shine = interpolate(f, [24, 50], [-60, 160], clamp);
  const lvl = f > 55 ? 2 : 1;
  return (
    <AbsoluteFill style={{ padding: "0 90px", justifyContent: "center" }}>
      <Aurora intensity={0.6} />
      <div style={{ position: "relative" }}>
        <div style={{ fontFamily: saira, fontWeight: 800, fontSize: 88, color: TEXT, lineHeight: 1 }}>
          CLEARANCE IS ISSUED,
        </div>
        <div style={{ fontFamily: saira, fontWeight: 800, fontSize: 88, color: GREY, lineHeight: 1 }}>
          NOT BOUGHT.
        </div>
        <div style={{ perspective: 1400, marginTop: 50 }}>
          <div
            style={{
              position: "relative",
              overflow: "hidden",
              transform: `rotateY(${rot}deg)`,
              borderRadius: 26,
              border: "1px solid rgba(255,255,255,0.14)",
              borderTop: `5px solid ${MINT}`,
              background:
                "linear-gradient(135deg, rgba(20,30,30,0.97), rgba(8,14,14,0.97) 60%, rgba(20,60,45,0.7))",
              padding: "40px 48px",
            }}
          >
            <div
              style={{
                position: "absolute",
                top: 0,
                bottom: 0,
                left: `${shine}%`,
                width: 140,
                background: "linear-gradient(100deg, rgba(255,255,255,0), rgba(255,255,255,0.18), rgba(255,255,255,0))",
              }}
            />
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <Logo size={56} glow={0.5} />
              <span style={{ fontFamily: saira, fontWeight: 700, letterSpacing: 8, fontSize: 30, color: TEXT }}>
                FROST
              </span>
              <span style={{ flex: 1 }} />
              <span style={{ fontFamily: mono, fontSize: 20, letterSpacing: 3, color: GREY }}>
                CLEARANCE CREDENTIAL
              </span>
            </div>
            <div style={{ fontFamily: mono, fontSize: 22, letterSpacing: 4, color: GREY, marginTop: 36 }}>
              OPERATIVE
            </div>
            <div style={{ fontFamily: mono, fontSize: 64, color: TEXT, marginTop: 6 }}>@you</div>
            <div style={{ display: "flex", gap: 80, marginTop: 30 }}>
              <div>
                <div style={{ fontFamily: mono, fontSize: 22, letterSpacing: 4, color: GREY }}>LEVEL</div>
                <div
                  style={{
                    fontFamily: saira,
                    fontSize: 56,
                    color: MINT,
                    marginTop: 4,
                    textShadow: f > 55 && f < 62 ? `0 0 30px ${MINT}` : "none",
                  }}
                >
                  CRYO-{lvl}
                </div>
                <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                  {[0, 1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      style={{
                        width: 40,
                        height: 7,
                        borderRadius: 4,
                        background: i < lvl ? MINT : "rgba(255,255,255,0.15)",
                      }}
                    />
                  ))}
                </div>
              </div>
              <div>
                <div style={{ fontFamily: mono, fontSize: 22, letterSpacing: 4, color: GREY }}>SNOWFLAKE ID</div>
                <div style={{ fontFamily: mono, fontSize: 40, color: TEXT, marginTop: 10 }}>D6D8-78F2</div>
              </div>
            </div>
          </div>
        </div>
        <div style={{ fontFamily: saira, fontSize: 44, color: TEXT, marginTop: 36, opacity: interpolate(f, [50, 60], [0, 1], clamp) }}>
          Hold <span style={{ color: MINT }}>$FROST</span>, raise your clearance.
        </div>
      </div>
    </AbsoluteFill>
  );
};

const SceneLogo: React.FC = () => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, 14], [1.6, 1], { ...clamp, easing: ease });
  const op = interpolate(f, [0, 6], [0, 1], clamp);
  const flash = interpolate(f, [0, 3, 10], [0.8, 0.5, 0], clamp);
  const glow = 1 + 0.5 * Math.sin(f * 0.18);
  return (
    <AbsoluteFill style={{ transform: shake(f, 0, 22, 12) }}>
      <Aurora intensity={1} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", textAlign: "center" }}>
        <div style={{ transform: `scale(${s})`, opacity: op }}>
          <Logo size={170} glow={glow} />
        </div>
        <div
          style={{
            fontFamily: saira,
            fontWeight: 800,
            fontSize: 160,
            color: TEXT,
            letterSpacing: 6,
            marginTop: 24,
            opacity: op,
            transform: `scale(${s})`,
          }}
        >
          $FROST
        </div>
        <div
          style={{
            fontFamily: saira,
            fontWeight: 600,
            fontSize: 32,
            letterSpacing: 12,
            color: TEXT,
            opacity: interpolate(f, [12, 22], [0, 1], clamp),
          }}
        >
          FREEZE THE QUANTUM THREAT
        </div>
        <div
          style={{
            fontFamily: mono,
            fontSize: 30,
            color: MINT,
            marginTop: 60,
            opacity: interpolate(f, [26, 36], [0, 1], clamp),
          }}
        >
          File 04 unseals tonight.
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: ICE, opacity: flash }} />
    </AbsoluteFill>
  );
};

// ---------- audio ----------
const sfx: [number, string, number][] = [
  [4, "type", 0.5],
  [22, "glitch", 0.35],
  [T_BREAK, "data", 0.5],
  [T_BREAK + 57, "alarm", 0.55],
  [T_FLASH, "hit", 0.7],
  [T_FLASH + 15, "hit", 0.7],
  [T_FLASH + 30, "hit", 0.8],
  [T_QDAY, "glitch", 0.5],
  [T_FREEZE - 30, "riser", 0.7],
  [T_FREEZE, "freeze", 0.9],
  [T_FREEZE, "impact", 0.9],
  ...new Array(12).fill(0).map((_, i) => [T_FILES + 8 + i * 4, "tick", 0.45] as [number, string, number]),
  [T_CARD - 6, "whoosh", 0.6],
  [T_CARD + 26, "scan", 0.5],
  [T_CARD + 55, "lvl", 0.6],
  [T_LOGO - 6, "whoosh", 0.6],
  [T_LOGO, "impact", 0.9],
];

export const FrostAd: React.FC = () => {
  const frame = useCurrentFrame();
  const frostAmt = interpolate(frame, [T_FREEZE, T_FREEZE + 8, T_FILES - 15, T_FILES], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <Sequence from={T_KEY} durationInFrames={T_BREAK - T_KEY}>
        <SceneKey />
      </Sequence>
      <Sequence from={T_BREAK} durationInFrames={T_FLASH - T_BREAK}>
        <SceneBreak />
      </Sequence>
      <Sequence from={T_FLASH} durationInFrames={15}>
        <FlashWord word="BITCOIN" dur={15} />
      </Sequence>
      <Sequence from={T_FLASH + 15} durationInFrames={15}>
        <FlashWord word="ETHEREUM" dur={15} />
      </Sequence>
      <Sequence from={T_FLASH + 30} durationInFrames={15}>
        <FlashWord word="YOUR WALLET" dur={15} />
      </Sequence>
      <Sequence from={T_QDAY} durationInFrames={T_FREEZE - T_QDAY}>
        <SceneQDay />
      </Sequence>
      <Sequence from={T_FREEZE} durationInFrames={T_FILES - T_FREEZE}>
        <SceneDecember />
      </Sequence>
      <Sequence from={T_FILES} durationInFrames={T_CARD - T_FILES}>
        <SceneFiles />
      </Sequence>
      <Sequence from={T_CARD} durationInFrames={T_LOGO - T_CARD}>
        <SceneCard />
      </Sequence>
      <Sequence from={T_LOGO}>
        <SceneLogo />
      </Sequence>

      {frame >= T_FREEZE && frame < T_FILES && <Frost amount={frostAmt} />}
      <Vignette />
      <Grain />

      {/* music: tension until the freeze, payoff after */}
      <Audio
        src={staticFile("audio/tension.mp3")}
        volume={(f) => interpolate(f, [0, 10, T_FREEZE - 4, T_FREEZE], [0, 0.65, 0.65, 0], clamp)}
      />
      <Sequence from={T_FREEZE}>
        <Audio
          src={staticFile("audio/payoff.mp3")}
          volume={(f) => interpolate(f, [0, 4, TOTAL - T_FREEZE - 20, TOTAL - T_FREEZE], [0, 0.7, 0.7, 0], clamp)}
        />
      </Sequence>
      {sfx.map(([at, file, vol], i) => (
        <Sequence key={i} from={at}>
          <Audio src={staticFile(`audio/${file}.mp3`)} volume={vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const FrostAdComposition = () => (
  <Composition id="FrostAd" component={FrostAd} durationInFrames={TOTAL} fps={FPS} width={W} height={H} />
);
