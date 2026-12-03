import React from "react";
import {
  AbsoluteFill,
  Composition,
  Easing,
  Sequence,
  interpolate,
  random,
  useCurrentFrame,
} from "remotion";
import { staticFile, continueRender, delayRender } from "remotion";
import { Audio } from "@remotion/media";

const saira = "FrostSaira";
const mono = "FrostMono";

const fontFiles: [string, string, string][] = [
  [saira, "400", "saira-latin-400-normal.woff2"],
  [saira, "600", "saira-latin-600-normal.woff2"],
  [saira, "700", "saira-latin-700-normal.woff2"],
  [saira, "800", "saira-latin-800-normal.woff2"],
  [mono, "400", "space-mono-latin-400-normal.woff2"],
  [mono, "700", "space-mono-latin-700-normal.woff2"],
];
if (typeof document !== "undefined") {
  const handle = delayRender("fonts");
  Promise.all(
    fontFiles.map(([fam, weight, file]) => {
      const face = new FontFace(fam, `url(${staticFile(`fonts/${file}`)})`, { weight });
      document.fonts.add(face);
      return face.load();
    }),
  ).then(() => continueRender(handle));
}

const MINT = "#5DFDB4";
const BG = "#060b0b";
const TEXT = "#EEF3F1";
const GREY = "#8F9C98";

const W = 1080;
const H = 1080;
const FPS = 30;

const ease = Easing.bezier(0.16, 1, 0.3, 1);

const fadeUp = (frame: number, start: number, dur = 18) => ({
  opacity: interpolate(frame, [start, start + dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  }),
  transform: `translateY(${interpolate(frame, [start, start + dur], [28, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  })}px)`,
});

const sceneFade = (frame: number, dur: number) =>
  interpolate(frame, [0, 10, dur - 10, dur], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

const Logo: React.FC<{ size: number; glow?: number }> = ({ size, glow = 1 }) => (
  <svg
    width={size}
    height={size * 0.82}
    viewBox="0 0 100 82"
    style={{ filter: `drop-shadow(0 0 ${14 * glow}px ${MINT}aa)` }}
  >
    <path d="M22 0 H100 L86 20 H8 Z" fill={MINT} />
    <path d="M14 31 H78 L64 51 H0 Z" fill={MINT} />
    <path d="M14 62 H48 L34 82 H0 Z" fill={MINT} />
  </svg>
);

const Tag: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 16,
      border: "1px solid rgba(255,255,255,0.18)",
      borderRadius: 12,
      padding: "12px 22px",
      fontFamily: saira,
      fontWeight: 700,
      letterSpacing: 4,
      fontSize: 26,
      color: TEXT,
      background: "rgba(0,0,0,0.35)",
    }}
  >
    <span
      style={{
        width: 26,
        height: 8,
        background: MINT,
        transform: "skewX(-35deg)",
        display: "inline-block",
      }}
    />
    {children}
  </div>
);

const Aurora: React.FC = () => {
  const frame = useCurrentFrame();
  const beams = new Array(16).fill(0).map((_, i) => {
    const x = random(`x${i}`) * 100;
    const w = 20 + random(`w${i}`) * 90;
    const base = 0.12 + random(`o${i}`) * 0.35;
    const speed = 0.02 + random(`s${i}`) * 0.05;
    const flicker = base * (0.65 + 0.35 * Math.sin(frame * speed + i * 1.7));
    const drift = Math.sin(frame * 0.01 + i) * 12;
    return (
      <div
        key={i}
        style={{
          position: "absolute",
          left: `calc(${x}% + ${drift}px)`,
          top: 0,
          width: w,
          height: "78%",
          background: `linear-gradient(to bottom, rgba(93,253,180,0) 0%, rgba(60,220,150,${flicker}) 55%, rgba(93,253,180,0) 100%)`,
          filter: "blur(18px)",
        }}
      />
    );
  });
  const stars = new Array(60).fill(0).map((_, i) => (
    <div
      key={`s${i}`}
      style={{
        position: "absolute",
        left: `${random(`sx${i}`) * 100}%`,
        top: `${random(`sy${i}`) * 60}%`,
        width: 2,
        height: 2,
        borderRadius: 2,
        background: "#fff",
        opacity: 0.15 + 0.4 * Math.abs(Math.sin(frame * 0.05 + i)),
      }}
    />
  ));
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      {beams}
      {stars}
      {/* horizon */}
      <div
        style={{
          position: "absolute",
          left: "-20%",
          width: "140%",
          top: "70%",
          height: 900,
          borderRadius: "50%",
          background: BG,
          boxShadow: "0 -30px 80px rgba(93,253,180,0.18)",
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(to bottom, rgba(6,11,11,0.15), rgba(6,11,11,0.55) 60%, rgba(6,11,11,0.95))",
        }}
      />
    </AbsoluteFill>
  );
};

const headline: React.CSSProperties = {
  fontFamily: saira,
  fontWeight: 800,
  fontSize: 104,
  lineHeight: 1.0,
  letterSpacing: 1,
  color: TEXT,
  textTransform: "uppercase",
};

const SceneThreat: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        padding: "0 90px",
        justifyContent: "center",
        opacity: sceneFade(f, dur),
      }}
    >
      <div style={fadeUp(f, 4)}>
        <Tag>FILE 00 · INTRO</Tag>
      </div>
      <div style={{ ...headline, marginTop: 48, ...fadeUp(f, 12) }}>
        The quantum
        <br />
        threat is real.
      </div>
      <div style={{ ...headline, color: GREY, marginTop: 10, ...fadeUp(f, 38) }}>
        Its date is not.
      </div>
    </AbsoluteFill>
  );
};

const files = [
  { n: "01", t: "The Cold Room", open: true },
  { n: "02", t: "Incident 0001", open: true },
  { n: "03", t: "L1 Cryo-Lattice Shell", open: true },
  { n: "04", t: "Sealed", open: false },
  { n: "05", t: "Sealed", open: false },
];

const SceneFiles: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const secs = 9 * 3600 + 41 * 60 + 13 - Math.floor(f / FPS);
  const hh = String(Math.floor(secs / 3600)).padStart(2, "0");
  const mm = String(Math.floor((secs % 3600) / 60)).padStart(2, "0");
  const ss = String(secs % 60).padStart(2, "0");
  return (
    <AbsoluteFill
      style={{ padding: "0 90px", justifyContent: "center", opacity: sceneFade(f, dur) }}
    >
      <div style={{ ...headline, fontSize: 96, ...fadeUp(f, 2) }}>Twelve files.</div>
      <div style={{ ...headline, fontSize: 96, color: GREY, ...fadeUp(f, 14) }}>
        One a night.
      </div>
      <div style={{ marginTop: 50 }}>
        {files.map((file, i) => (
          <div
            key={file.n}
            style={{
              display: "flex",
              alignItems: "center",
              borderTop: "1px solid rgba(255,255,255,0.12)",
              padding: "20px 0",
              fontFamily: saira,
              fontSize: 40,
              color: file.open ? TEXT : "#4d5a57",
              ...fadeUp(f, 26 + i * 6, 14),
            }}
          >
            <span style={{ width: 90, fontWeight: 600 }}>{file.n}</span>
            <span style={{ flex: 1 }}>
              {file.open ? (
                <span
                  style={{
                    display: "inline-block",
                    width: 22,
                    height: 7,
                    background: MINT,
                    transform: "skewX(-35deg)",
                    marginRight: 20,
                    verticalAlign: "middle",
                  }}
                />
              ) : (
                <svg width="24" height="28" viewBox="0 0 24 28" style={{ marginRight: 20, verticalAlign: "middle" }}>
                  <rect x="3" y="12" width="18" height="14" rx="3" fill="none" stroke="#4d5a57" strokeWidth="2.5" />
                  <path d="M7 12 V8 a5 5 0 0 1 10 0 V12" fill="none" stroke="#4d5a57" strokeWidth="2.5" />
                </svg>
              )}
              {file.t}
            </span>
            <span
              style={{
                fontFamily: file.n === "04" ? mono : saira,
                fontSize: 34,
                color: file.open ? MINT : file.n === "04" ? TEXT : "#4d5a57",
              }}
            >
              {file.open ? "Read →" : file.n === "04" ? `${hh}:${mm}:${ss}` : "Dec 5"}
            </span>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const SceneCard: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const level = interpolate(f, [95, 115], [1, 2], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const lvl = level >= 2 ? 2 : 1;
  return (
    <AbsoluteFill
      style={{ padding: "0 90px", justifyContent: "center", opacity: sceneFade(f, dur) }}
    >
      <div style={{ ...headline, fontSize: 92, ...fadeUp(f, 2) }}>
        Clearance is issued,
      </div>
      <div style={{ ...headline, fontSize: 92, color: GREY, ...fadeUp(f, 12) }}>
        not bought.
      </div>
      <div
        style={{
          marginTop: 50,
          borderRadius: 26,
          border: "1px solid rgba(255,255,255,0.14)",
          borderTop: `5px solid ${MINT}`,
          background:
            "linear-gradient(135deg, rgba(20,30,30,0.95), rgba(8,14,14,0.95) 60%, rgba(20,60,45,0.6))",
          padding: "40px 48px",
          ...fadeUp(f, 22, 20),
        }}
      >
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
        <div style={{ fontFamily: mono, fontSize: 22, letterSpacing: 4, color: GREY, marginTop: 40 }}>
          OPERATIVE
        </div>
        <div style={{ fontFamily: mono, fontSize: 64, color: TEXT, marginTop: 6 }}>@you</div>
        <div style={{ display: "flex", gap: 80, marginTop: 34 }}>
          <div>
            <div style={{ fontFamily: mono, fontSize: 22, letterSpacing: 4, color: GREY }}>LEVEL</div>
            <div style={{ fontFamily: saira, fontSize: 52, color: MINT, marginTop: 4 }}>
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
      <div
        style={{
          fontFamily: saira,
          fontSize: 44,
          color: TEXT,
          marginTop: 40,
          ...fadeUp(f, 50),
        }}
      >
        Hold <span style={{ color: MINT }}>$FROST</span>, raise your clearance.
      </div>
    </AbsoluteFill>
  );
};

const SceneOutro: React.FC = () => {
  const f = useCurrentFrame();
  const glow = 1 + 0.4 * Math.sin(f * 0.15);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", textAlign: "center" }}>
      <div style={{ ...fadeUp(f, 0, 22) }}>
        <Logo size={170} glow={glow} />
      </div>
      <div
        style={{
          fontFamily: saira,
          fontWeight: 800,
          fontSize: 150,
          color: TEXT,
          letterSpacing: 6,
          marginTop: 30,
          ...fadeUp(f, 10),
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
          marginTop: 10,
          ...fadeUp(f, 20),
        }}
      >
        FREEZE THE QUANTUM THREAT
      </div>
      <div style={{ fontFamily: mono, fontSize: 30, color: MINT, marginTop: 60, ...fadeUp(f, 34) }}>
        File 04 unseals tonight.
      </div>
    </AbsoluteFill>
  );
};

const S1 = 115;
const S2 = 115;
const S3 = 150;
const S4 = 100;
const TOTAL = S1 + S2 + S3 + S4;

const sfx: [number, string, number][] = [
  [0, "crackle", 0.35],
  [S1 - 8, "whoosh", 0.6],
  [S1 + 26, "tick", 0.5],
  [S1 + 32, "tick", 0.5],
  [S1 + 38, "tick", 0.5],
  [S1 + 44, "lock", 0.55],
  [S1 + S2 - 8, "whoosh", 0.6],
  [S1 + S2 + 22, "scan", 0.5],
  [S1 + S2 + 95, "tick", 0.6],
  [S1 + S2 + S3 - 8, "whoosh", 0.6],
  [S1 + S2 + S3, "impact", 0.8],
];

export const FrostIntro: React.FC = () => {
  return (
    <AbsoluteFill>
      <Aurora />
      <Audio
        src={staticFile("audio/music.mp3")}
        volume={(f) => interpolate(f, [0, 15, TOTAL - 20, TOTAL], [0, 0.7, 0.7, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
      />
      <Audio src={staticFile("audio/ambient.mp3")} volume={0.18} />
      {sfx.map(([at, file, vol], i) => (
        <Sequence key={i} from={at}>
          <Audio src={staticFile(`audio/${file}.mp3`)} volume={vol} />
        </Sequence>
      ))}
      <Sequence durationInFrames={S1}>
        <SceneThreat dur={S1} />
      </Sequence>
      <Sequence from={S1} durationInFrames={S2}>
        <SceneFiles dur={S2} />
      </Sequence>
      <Sequence from={S1 + S2} durationInFrames={S3}>
        <SceneCard dur={S3} />
      </Sequence>
      <Sequence from={S1 + S2 + S3} durationInFrames={S4}>
        <SceneOutro />
      </Sequence>
    </AbsoluteFill>
  );
};

export const MyComposition = () => {
  return (
    <Composition
      id="FrostIntro"
      component={FrostIntro}
      durationInFrames={TOTAL}
      fps={FPS}
      width={W}
      height={H}
    />
  );
};
