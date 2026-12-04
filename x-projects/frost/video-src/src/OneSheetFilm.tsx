import React from "react";
import { AbsoluteFill, Composition, Img, Sequence, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { AQUA, C, Flash, Logo, focus, out, rise } from "./Cut";
import { Billing, Grain, Rating, bill } from "./OneSheet";

const SANS = "CutSaira";
const SERIF = "CutSerif";
const MONO = "CutAzeret";
const W = 1080;
const H = 1350;

// music = launch_edit.wav (same cut as the launch video). beat = 18f.
// 270-374 four hits + build, 374-386 silence, 386 drop.
const T = { tag: 30, names: 108, story: 198, hits: 270, breath: 374, drop: 386, total: 506 };
const NAMES = ["RIME", "NÉVÉ", "FIRN", "HOARFROST", "SERAC"];
// station windows in poster space; each one lights with a name
const WINDOWS: [number, number][] = [
  [838, 812], [705, 822], [565, 828], [508, 830], [388, 833],
];

// snow that actually blows: three depths, wind from the left, slight fall
const Blizzard: React.FC<{ n: number; gust?: number }> = ({ n, gust = 1 }) => {
  const f = useCurrentFrame();
  const ang = (12 * Math.PI) / 180;
  return (
    <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
      <defs>
        <filter id="fb1"><feGaussianBlur stdDeviation="1.1" /></filter>
        <filter id="fb2"><feGaussianBlur stdDeviation="4" /></filter>
      </defs>
      {Array.from({ length: n }, (_, i) => {
        const d = random(`d${i}`);
        const sp = (d < 0.72 ? 3 + d * 5 : d < 0.985 ? 14 + d * 10 : 30) * gust;
        const wob = Math.sin(f / 9 + i) * 4;
        const x = ((random(`x${i}`) * (W + 200) + f * sp * Math.cos(ang)) % (W + 200)) - 100;
        const y = ((random(`y${i}`) * (H + 200) + f * sp * Math.sin(ang) + wob) % (H + 200)) - 100;
        if (d < 0.72) return <circle key={i} cx={x} cy={y} r={0.6 + d * 1.2} fill="#e8f4f0" opacity={0.25 + d * 0.4} />;
        if (d < 0.985)
          return <ellipse key={i} cx={x} cy={y} rx={6 + d * 6 * gust} ry={1.4} fill="#eef8f5" opacity={0.45} transform={`rotate(12 ${x} ${y})`} filter="url(#fb1)" />;
        return <circle key={i} cx={x} cy={y} r={7 + d * 6} fill="#eef8f5" opacity={0.12} filter="url(#fb2)" />;
      })}
    </svg>
  );
};

const Plate: React.FC = () => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, T.drop], [1.22, 1.06], C) - interpolate(f, [T.drop, T.drop + 14, T.total], [0, 0.06, 0.07], { ...C, easing: out });
  const lit = (i: number) => interpolate(f, [T.names + i * 18, T.names + i * 18 + 3], [0, 1], C);
  const flick = (i: number) => (f > T.names + i * 18 && f < T.names + i * 18 + 8 && random(`fl${i}${f}`) < 0.4 ? 0.3 : 1);
  return (
    <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: "60% 62%" }}>
      <Img src={staticFile("site/photos/whiteout.webp")} style={{ position: "absolute", height: H * 1.02, left: -880, top: 60, filter: "contrast(1.18) brightness(0.92) saturate(0.9)" }} />
      {/* windows start dark, come on one by one */}
      {WINDOWS.map(([x, y], i) => (
        <div key={i} style={{ position: "absolute", left: x - 22, top: y - 26, width: 44, height: 52, background: "#0a1514", filter: "blur(5px)", opacity: 1 - lit(i) * flick(i) }} />
      ))}
    </AbsoluteFill>
  );
};

const Grade: React.FC = () => (
  <>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #020a0a 0%, rgba(2,12,12,0.92) 14%, rgba(4,20,20,0.35) 38%, rgba(0,0,0,0) 55%, rgba(2,8,8,0.55) 78%, #010505 100%)" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 30% at 62% 64%, rgba(255,186,120,0.10), rgba(0,0,0,0) 70%)", mixBlendMode: "screen" }} />
    <AbsoluteFill style={{ background: "rgba(20,90,80,0.18)", mixBlendMode: "color" }} />
  </>
);

// the four hits: one card per beat, then the build
const HITS: [number, string][] = [
  [T.hits, "SIX LAYERS."],
  [T.hits + 18, "SIX NIGHTS."],
  [T.hits + 36, "TWELVE FILES."],
  [T.hits + 54, "ONE CLEARANCE."],
];
const Hits: React.FC = () => {
  const f = useCurrentFrame();
  const cur = [...HITS].reverse().find((h) => f >= h[0]);
  const build = f >= T.hits + 72;
  const sh = build ? (random(`b${f}`) - 0.5) * interpolate(f, [T.hits + 72, T.breath], [2, 16], C) : 0;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", transform: `translate(${sh}px, ${sh * 0.5}px)` }}>
      <AbsoluteFill style={{ background: "rgba(1,6,6,0.55)" }} />
      {!build && cur && (
        <div key={cur[0]} style={{ ...bill(150, "#f1f8f5", 700), letterSpacing: "0.04em", transform: `scale(${interpolate(f, [cur[0], cur[0] + 18], [1.08, 1], { ...C, easing: out })})` }}>
          {cur[1]}
        </div>
      )}
      {build && (
        <div style={{ textAlign: "center" }}>
          <div style={{ ...bill(54, AQUA, 600), letterSpacing: "0.3em", paddingLeft: "0.3em", ...rise(f, T.hits + 72, 20, 8) }}>ABSOLUTE ZERO</div>
          <div style={{ ...bill(150, "#f1f8f5", 700), letterSpacing: "0.04em", marginTop: 10, ...focus(f, T.hits + 78, 10) }}>JANUARY 1</div>
          <div style={{ fontFamily: MONO, fontSize: 22, color: "rgba(232,242,238,0.7)", letterSpacing: "0.2em", marginTop: 22, opacity: f >= T.hits + 90 ? 1 : 0 }}>THE SITE FREEZES OVER</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

export const OneSheetFilm: React.FC = () => {
  const f = useCurrentFrame();
  const pre = f < T.hits;
  const post = f >= T.drop;
  const shownNames = NAMES.filter((_, i) => f >= T.names + i * 18 || post);
  const dropS = interpolate(f, [T.drop, T.drop + 10], [1.18, 1], { ...C, easing: out });
  const shake = f >= T.drop && f < T.drop + 7 ? (random(`d${f}`) - 0.5) * 24 : 0;
  const gust = f >= T.hits && f < T.breath ? 2.2 : f >= T.drop && f < T.drop + 20 ? 3 : 1;
  return (
    <AbsoluteFill style={{ background: "#010505", overflow: "hidden" }}>
      <AbsoluteFill style={{ opacity: interpolate(f, [0, 30], [0, 1], C), transform: `translate(${shake}px, ${shake * 0.5}px)` }}>
        {f < T.breath || post ? (
          <>
            <Plate />
            <Grade />
            <Blizzard n={420} gust={gust} />
          </>
        ) : null}

        {/* cast line: names land one per beat */}
        {f < T.hits || post ? (
          <div style={{ position: "absolute", top: post ? 54 : 150, left: 0, right: 0, display: "flex", justifyContent: "space-between", padding: "0 80px", ...bill(25, "rgba(232,242,238,0.85)", 500), letterSpacing: "0.18em" }}>
            {NAMES.map((n, i) => (
              <span key={n} style={post ? undefined : { ...focus(f, T.names + i * 18, 10), opacity: shownNames.includes(n) ? 1 : 0 }}>{n}</span>
            ))}
          </div>
        ) : null}

        {/* tagline */}
        {f < T.hits || post ? (
          <div style={{ position: "absolute", top: pre ? 280 : 150, left: 0, right: 0, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: pre ? 62 : 46, color: "rgba(236,244,241,0.92)", lineHeight: 1.12 }}>
            <div style={post ? undefined : focus(f, T.tag, 18)}>“We make the attack</div>
            <div style={post ? undefined : focus(f, T.tag + 36, 18)}>too cold to finish.”</div>
          </div>
        ) : null}
        {pre && (
          <div style={{ position: "absolute", top: 500, left: 0, right: 0, textAlign: "center", ...bill(30, "rgba(232,242,238,0.9)", 500), letterSpacing: "0.5em", paddingLeft: "0.5em", opacity: interpolate(f, [T.story + 36, T.story + 60], [0, 1], C) }}>
            A STORY IN TWELVE FILES
          </div>
        )}
        {pre && (
          <div style={{ position: "absolute", top: 456, left: 0, right: 0, textAlign: "center", ...bill(22, "rgba(232,242,238,0.7)", 400), letterSpacing: "0.3em", opacity: interpolate(f, [T.story, T.story + 18], [0, 1], C) }}>
            FROST PROTOCOL PRESENTS
          </div>
        )}

        {f >= T.hits && f < T.breath && <Hits />}

        {/* the drop: the poster locks into place */}
        {post && (
          <>
            <div style={{ position: "absolute", top: 330, left: 0, right: 0, textAlign: "center", transform: `scale(${dropS})` }}>
              <div style={{ fontFamily: SANS, fontWeight: 800, fontStretch: "125%", fontSize: 232, letterSpacing: "0.06em", color: "#f1f8f5", lineHeight: 1, paddingLeft: "0.06em", textShadow: `0 0 30px rgba(170,240,214,${interpolate(f, [T.drop, T.drop + 30], [0.8, 0.35], C)}), 0 0 90px rgba(61,255,192,0.18)` }}>
                FROST
              </div>
              <div style={{ ...bill(30, "rgba(232,242,238,0.9)", 500), letterSpacing: "0.5em", marginTop: 16, paddingLeft: "0.5em" }}>A STORY IN TWELVE FILES</div>
            </div>
            <div style={{ position: "absolute", bottom: 300, left: 0, right: 0, textAlign: "center", ...rise(f, T.drop + 18, 24, 10) }}>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 18 }}>
                <Logo size={42} color={AQUA} />
                <div style={{ fontFamily: SANS, fontWeight: 800, fontStretch: "112%", fontSize: 52, color: "#f1f8f5", letterSpacing: "0.08em" }}>$FROST IS LIVE</div>
              </div>
              <div style={{ ...bill(30, "#e8f2ee", 600), letterSpacing: "0.3em", marginTop: 14 }}>ABSOLUTE ZERO · JANUARY 1</div>
            </div>
            <div style={{ position: "absolute", bottom: 112, left: 60, opacity: interpolate(f, [T.drop + 36, T.drop + 54], [0, 1], C) }}>
              <Billing width={960} />
            </div>
            <div style={{ position: "absolute", bottom: 34, left: 60, right: 60, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
              <div style={{ opacity: f >= T.drop + 54 ? 1 : 0, transform: `scale(${interpolate(f, [T.drop + 54, T.drop + 59], [1.6, 1], { ...C, easing: out })})`, transformOrigin: "0 100%" }}>
                <Rating scale={0.9} />
              </div>
              <div style={{ ...bill(26, "#e8f2ee", 600), letterSpacing: "0.12em", ...rise(f, T.drop + 36, 12, 10) }}>NOW ON PUMP.FUN</div>
              <div style={{ fontFamily: MONO, fontSize: 18, color: "rgba(232,242,238,0.8)", letterSpacing: "0.1em", ...rise(f, T.drop + 40, 12, 10) }}>@FROSTLZERO</div>
            </div>
          </>
        )}
      </AbsoluteFill>

      {/* breath: the silence before the drop */}
      {f >= T.breath && f < T.drop && (
        <AbsoluteFill style={{ background: "#000", alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontFamily: MONO, fontSize: 30, color: AQUA, letterSpacing: "0.3em" }}>00:00</div>
        </AbsoluteFill>
      )}
      {HITS.map((h) => (
        <Flash key={h[0]} at={h[0]} len={4} peak={0.18} />
      ))}
      <Flash at={T.drop} len={10} peak={0.9} />
      <Grain w={W} h={H} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 60%, rgba(0,0,0,0.5) 100%)" }} />
      {/* letterbox bars that open on the drop */}
      {!post && (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 90, background: "#000" }} />
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 90, background: "#000" }} />
        </>
      )}

      <Audio src={staticFile("audio/launch_edit.wav")} volume={(x) => interpolate(x, [0, 2, T.total - 15, T.total], [0, 0.9, 0.9, 0], C)} />
      <Audio src={staticFile("audio/wind.mp3")} volume={(x) => interpolate(x, [0, 20, T.breath - 6, T.breath, T.drop, T.drop + 10, T.total], [0, 0.45, 0.45, 0, 0, 0.3, 0.2], C)} loop />
      {(
        [
          ...NAMES.map((_, i) => [T.names + i * 18, "click", 0.35] as [number, string, number]),
          [T.hits, "hit", 0.45],
          [T.hits + 18, "hit", 0.45],
          [T.hits + 36, "braam", 0.55],
          [T.hits + 54, "ice", 0.5],
          [T.breath - 14, "reverse", 0.6],
          [T.drop, "impact", 0.95],
          [T.drop, "subdrop", 0.75],
          [T.drop + 2, "ice", 0.4],
          [T.drop + 54, "stamp", 0.6],
        ] as [number, string, number][]
      ).map(([at, s, v], i) => (
        <Sequence key={i} from={at}>
          <Audio src={staticFile(`audio/${s}.mp3`)} volume={v} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const OneSheetFilmComposition = () => (
  <Composition id="OneSheetFilm" component={OneSheetFilm} durationInFrames={T.total} fps={30} width={W} height={H} />
);
