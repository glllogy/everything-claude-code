import React from "react";
import { AbsoluteFill, Composition, Img, random, staticFile } from "remotion";
import { AQUA, Logo } from "./Cut";

const SANS = "CutSaira";
const SERIF = "CutSerif";
const MONO = "CutAzeret";

// condensed billing-block type, the way film posters set the credits
export const bill = (size: number, color = "rgba(226,238,234,0.72)", weight = 300): React.CSSProperties => ({
  fontFamily: SANS,
  fontStretch: "50%",
  fontWeight: weight,
  fontSize: size,
  letterSpacing: "0.02em",
  textTransform: "uppercase",
  color,
  lineHeight: 1,
});

const Snow: React.FC<{ w: number; h: number; n: number; seed: string }> = ({ w, h, n, seed }) => (
  <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
    <defs>
      <filter id={`b1${seed}`}>
        <feGaussianBlur stdDeviation="1.2" />
      </filter>
      <filter id={`b2${seed}`}>
        <feGaussianBlur stdDeviation="5" />
      </filter>
    </defs>
    {Array.from({ length: n }, (_, i) => {
      const x = random(`${seed}x${i}`) * w;
      const y = random(`${seed}y${i}`) * h;
      const d = random(`${seed}d${i}`);
      // three depths: far specks, mid flakes with a wind streak, near out-of-focus bokeh
      if (d < 0.72) return <circle key={i} cx={x} cy={y} r={0.6 + d * 1.2} fill="#e8f4f0" opacity={0.25 + d * 0.4} />;
      if (d < 0.985)
        return <ellipse key={i} cx={x} cy={y} rx={5 + d * 4} ry={1.4} fill="#eef8f5" opacity={0.45} transform={`rotate(-14 ${x} ${y})`} filter={`url(#b1${seed})`} />;
      return <circle key={i} cx={x} cy={y} r={6 + d * 6} fill="#eef8f5" opacity={0.12} filter={`url(#b2${seed})`} />;
    })}
  </svg>
);

export const Grain: React.FC<{ w: number; h: number }> = ({ w, h }) => (
  <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0, mixBlendMode: "overlay", opacity: 0.22 }}>
    <filter id="g">
      <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves={2} seed={7} />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <rect width={w} height={h} filter="url(#g)" />
  </svg>
);

export const Rating: React.FC<{ scale?: number }> = ({ scale = 1 }) => (
  <div style={{ display: "flex", border: "1.5px solid rgba(226,238,234,0.7)", transform: `scale(${scale})`, transformOrigin: "0 100%" }}>
    <div style={{ ...bill(40, "#e8f2ee", 800), padding: "6px 10px", borderRight: "1.5px solid rgba(226,238,234,0.7)", display: "flex", alignItems: "center" }}>CRYO-5</div>
    <div style={{ padding: "5px 10px", width: 250 }}>
      <div style={{ ...bill(15, "#e8f2ee", 700) }}>EYES ONLY</div>
      <div style={{ ...bill(12, "rgba(226,238,234,0.7)", 400), lineHeight: 1.15, marginTop: 3 }}>Contains sealed files, a quantum threat and extreme cold.</div>
    </div>
  </div>
);

export const Billing: React.FC<{ width: number; align?: "center" | "left" }> = ({ width, align = "center" }) => (
  <div style={{ width, textAlign: align }}>
    <div style={{ ...bill(27), letterSpacing: "0.04em" }}>
      FROST PROTOCOL <span style={bill(17)}>presents</span> A STORY IN TWELVE FILES <span style={bill(17)}>starring</span> RIME · NÉVÉ · FIRN · HOARFROST · SERAC
    </div>
    <div style={{ ...bill(19), marginTop: 9, letterSpacing: "0.05em" }}>
      <span style={bill(14)}>architecture</span> SIX LAYERS · SIX NIGHTS &nbsp;<span style={bill(14)}>clearance</span> CRYO-1 THROUGH CRYO-5 &nbsp;<span style={bill(14)}>issued</span> NOT BOUGHT &nbsp;<span style={bill(14)}>the archive opens</span> 00:00 UTC NIGHTLY
    </div>
    <div style={{ ...bill(13, "rgba(226,238,234,0.5)", 400), marginTop: 9, letterSpacing: "0.06em" }}>
      A STORY, NOT A SECURITY PRODUCT · IT PROTECTS NO FUNDS · MEME COINS ARE RISKY · THE CRYPTOGRAPHY IN THE ACADEMY IS REAL
    </div>
  </div>
);

// ---------- 4:5 one-sheet ----------
export const OneSheet: React.FC = () => {
  const W = 1080;
  const H = 1350;
  return (
    <AbsoluteFill style={{ background: "#03100f", overflow: "hidden" }}>
      {/* plate: the station in the whiteout, cropped tall */}
      <Img
        src={staticFile("site/photos/whiteout.webp")}
        style={{ position: "absolute", height: H * 1.02, left: -880, top: 60, filter: "contrast(1.18) brightness(0.92) saturate(0.9)" }}
      />
      {/* grade: deep teal sky, crushed blacks at the base */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #020a0a 0%, rgba(2,12,12,0.92) 14%, rgba(4,20,20,0.35) 38%, rgba(0,0,0,0) 55%, rgba(2,8,8,0.55) 78%, #010505 100%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 30% at 62% 64%, rgba(255,186,120,0.10), rgba(0,0,0,0) 70%)", mixBlendMode: "screen" }} />
      <AbsoluteFill style={{ background: "rgba(20,90,80,0.18)", mixBlendMode: "color" }} />
      <Snow w={W} h={H} n={420} seed="p" />

      {/* cast line */}
      <div style={{ position: "absolute", top: 54, left: 0, right: 0, display: "flex", justifyContent: "space-between", padding: "0 80px", ...bill(25, "rgba(232,242,238,0.85)", 500), letterSpacing: "0.18em" }}>
        {["RIME", "NÉVÉ", "FIRN", "HOARFROST", "SERAC"].map((n) => (
          <span key={n}>{n}</span>
        ))}
      </div>

      {/* tagline */}
      <div style={{ position: "absolute", top: 150, left: 0, right: 0, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 46, color: "rgba(236,244,241,0.92)", lineHeight: 1.12 }}>
        “We make the attack
        <br />
        too cold to finish.”
      </div>

      {/* title */}
      <div style={{ position: "absolute", top: 330, left: 0, right: 0, textAlign: "center" }}>
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 800,
            fontStretch: "125%",
            fontSize: 232,
            letterSpacing: "0.06em",
            color: "#f1f8f5",
            lineHeight: 1,
            paddingLeft: "0.06em",
            textShadow: "0 0 30px rgba(170,240,214,0.35), 0 0 90px rgba(61,255,192,0.18)",
          }}
        >
          FROST
        </div>
        <div style={{ ...bill(30, "rgba(232,242,238,0.9)", 500), letterSpacing: "0.5em", marginTop: 16, paddingLeft: "0.5em" }}>A STORY IN TWELVE FILES</div>
      </div>

      {/* release line */}
      <div style={{ position: "absolute", bottom: 300, left: 0, right: 0, textAlign: "center" }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 18 }}>
          <Logo size={42} color={AQUA} />
          <div style={{ fontFamily: SANS, fontWeight: 800, fontStretch: "112%", fontSize: 52, color: "#f1f8f5", letterSpacing: "0.08em" }}>$FROST IS LIVE</div>
        </div>
        <div style={{ ...bill(30, "#e8f2ee", 600), letterSpacing: "0.3em", marginTop: 14 }}>ABSOLUTE ZERO · JANUARY 1</div>
      </div>

      {/* billing block */}
      <div style={{ position: "absolute", bottom: 112, left: 60 }}>
        <Billing width={960} />
      </div>

      {/* footer: rating, handle */}
      <div style={{ position: "absolute", bottom: 34, left: 60, right: 60, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <Rating scale={0.9} />
        <div style={{ ...bill(26, "#e8f2ee", 600), letterSpacing: "0.12em" }}>NOW ON PUMP.FUN</div>
        <div style={{ fontFamily: MONO, fontSize: 18, color: "rgba(232,242,238,0.8)", letterSpacing: "0.1em" }}>@FROSTLZERO</div>
      </div>
      <Grain w={W} h={H} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 60%, rgba(0,0,0,0.5) 100%)" }} />
    </AbsoluteFill>
  );
};

// ---------- 16:9 banner version ----------
export const OneSheetWide: React.FC = () => {
  const W = 1920;
  const H = 1080;
  return (
    <AbsoluteFill style={{ background: "#03100f", overflow: "hidden" }}>
      <Img src={staticFile("site/photos/whiteout.webp")} style={{ position: "absolute", width: W * 1.08, left: -60, top: -80, filter: "contrast(1.18) brightness(0.9) saturate(0.9)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(1,8,8,0.92) 0%, rgba(2,12,12,0.7) 32%, rgba(0,0,0,0) 60%)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(0deg, #010505 0%, rgba(1,6,6,0.6) 22%, rgba(0,0,0,0) 45%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 30% 22% at 72% 54%, rgba(255,186,120,0.10), rgba(0,0,0,0) 70%)", mixBlendMode: "screen" }} />
      <AbsoluteFill style={{ background: "rgba(20,90,80,0.18)", mixBlendMode: "color" }} />
      <Snow w={W} h={H} n={650} seed="w" />

      <div style={{ position: "absolute", top: 64, left: 110, display: "flex", gap: 46, ...bill(26, "rgba(232,242,238,0.85)", 500), letterSpacing: "0.18em" }}>
        {["RIME", "NÉVÉ", "FIRN", "HOARFROST", "SERAC"].map((n) => (
          <span key={n}>{n}</span>
        ))}
      </div>
      <div style={{ position: "absolute", top: 210, left: 104 }}>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 50, color: "rgba(236,244,241,0.92)", lineHeight: 1.1, marginLeft: 8 }}>“We make the attack too cold to finish.”</div>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontStretch: "125%", fontSize: 250, letterSpacing: "0.05em", color: "#f1f8f5", lineHeight: 1, marginTop: 18, textShadow: "0 0 30px rgba(170,240,214,0.35), 0 0 90px rgba(61,255,192,0.18)" }}>
          FROST
        </div>
        <div style={{ ...bill(30, "rgba(232,242,238,0.9)", 500), letterSpacing: "0.5em", marginTop: 14, marginLeft: 10 }}>A STORY IN TWELVE FILES</div>
        <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 70, marginLeft: 8 }}>
          <Logo size={44} color={AQUA} />
          <div style={{ fontFamily: SANS, fontWeight: 800, fontStretch: "112%", fontSize: 54, color: "#f1f8f5", letterSpacing: "0.08em" }}>$FROST IS LIVE</div>
        </div>
        <div style={{ ...bill(30, "#e8f2ee", 600), letterSpacing: "0.3em", marginTop: 12, marginLeft: 10 }}>ABSOLUTE ZERO · JANUARY 1</div>
      </div>
      <div style={{ position: "absolute", bottom: 118, left: 110 }}>
        <Billing width={1100} align="left" />
      </div>
      <div style={{ position: "absolute", bottom: 36, left: 110, right: 110, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <Rating />
        <div style={{ ...bill(28, "#e8f2ee", 600), letterSpacing: "0.12em" }}>NOW ON PUMP.FUN</div>
        <div style={{ fontFamily: MONO, fontSize: 20, color: "rgba(232,242,238,0.8)", letterSpacing: "0.1em" }}>@FROSTLZERO</div>
      </div>
      <Grain w={W} h={H} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 60%, rgba(0,0,0,0.5) 100%)" }} />
    </AbsoluteFill>
  );
};

export const OneSheetComposition = () => (
  <>
    <Composition id="OneSheet" component={OneSheet} durationInFrames={1} fps={30} width={1080} height={1350} />
    <Composition id="OneSheetWide" component={OneSheetWide} durationInFrames={1} fps={30} width={1920} height={1080} />
  </>
);
