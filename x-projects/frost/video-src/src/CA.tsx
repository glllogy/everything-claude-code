import React from "react";
import { AbsoluteFill, Composition, Easing, Sequence, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { AQUA, BG, BlurDefs, C, Clip, CRIT, DIM, FAINT, FW, Flash, Grain, LINE, Logo, MUTE, PANEL, Page, Tag, Typed, focus, mbFilter, mono, out, pop, rise, sans, serif } from "./Cut";

// music: score 37.13s -> 43.62s, 0.4s silence, tail. beat = 18f. hits at 54, 90, 108, 126, 144, 180; final 207.
const K = { type: 54, copy: 90, w1: 108, w2: 126, w3: 144, stamp: 180, breath: 195, final: 207, total: 327 };

type P = { ca: string };

const CABox: React.FC<{ ca: string; shown: number; size?: number; glow?: number }> = ({ ca, shown, size = 46, glow = 0 }) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 26,
      padding: "28px 36px",
      borderRadius: 18,
      background: "#070b0a",
      border: `2px solid ${AQUA}`,
      boxShadow: `0 0 0 6px rgba(61,255,192,0.06), 0 0 ${60 * glow}px rgba(61,255,192,${0.5 * glow})`,
    }}
  >
    <span style={{ ...mono(22, AQUA, 0.2), fontWeight: 700 }}>CA</span>
    <span style={{ fontFamily: "CutAzeret", fontSize: size, color: FW, letterSpacing: "0.02em", whiteSpace: "nowrap" }}>
      {ca.slice(0, shown)}
      <span style={{ color: AQUA, opacity: shown < ca.length ? 1 : 0 }}>▍</span>
    </span>
  </div>
);

const Cursor: React.FC<{ x: number; y: number; down?: boolean }> = ({ x, y, down }) => (
  <svg width="46" height="56" viewBox="0 0 18 22" style={{ position: "absolute", left: x, top: y, transform: `scale(${down ? 0.85 : 1})`, transformOrigin: "0 0", filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.6))", zIndex: 50 }}>
    <path d="M1 1 L1 17 L5.2 13.2 L8 20 L11 18.8 L8.3 12.2 L14 12.2 Z" fill="#fff" stroke="#000" strokeWidth="1.3" strokeLinejoin="round" />
  </svg>
);

const Main: React.FC<P> = ({ ca }) => {
  const f = useCurrentFrame();
  const shown = Math.max(0, Math.min(ca.length, Math.floor((f - K.type) * 1.4)));
  const copied = f >= K.copy;
  const cx = interpolate(f, [60, 84, K.copy], [900, 290, 250], { ...C, easing: Easing.bezier(0.65, 0, 0.35, 1) });
  const cy = interpolate(f, [60, 84, K.copy], [940, 720, 700], { ...C, easing: Easing.bezier(0.65, 0, 0.35, 1) });
  const down = f >= K.copy && f < K.copy + 4;
  const words: [number, string, string][] = [
    [K.w1, "Only this one.", FW],
    [K.w2, "Check it twice.", FW],
    [K.w3, "Anything else is a fake.", CRIT],
  ];
  const cur = [...words].reverse().find((w) => f >= w[0]);
  const stamped = f >= K.stamp;
  const sh = (f >= K.type && f < K.type + 5) || (stamped && f < K.stamp + 5) ? (random(`s${f}`) - 0.5) * 20 : 0;
  return (
    <AbsoluteFill style={{ background: BG, transform: `translate(${sh}px, ${sh * 0.4}px)` }}>
      <AbsoluteFill style={{ opacity: 0.5 }}>
        <Page cam={{ cx: 960, cy: 320, w: interpolate(f, [0, K.breath], [820, 720], C) }}>
          <Clip src="site/clips/hero.mp4" />
        </Page>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(5,8,7,1) 25%, rgba(5,8,7,0.4) 100%)" }} />
      <div style={{ position: "absolute", left: 140, top: 150 }}>
        <Tag style={rise(f, 2, 12)}>OFFICIAL CONTRACT ADDRESS · SOLANA</Tag>
        <div style={{ display: "flex", alignItems: "center", gap: 30, marginTop: 30, ...rise(f, 6, 30) }}>
          <Logo size={110} />
          <div style={{ ...sans(150, FW, 800), letterSpacing: 4 }}>$FROST</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 140, top: 520 }}>
        <div style={{ position: "relative", display: "inline-block", ...pop(f, 30) }}>
          <CABox ca={ca} shown={shown} glow={copied ? interpolate(f, [K.copy, K.copy + 12], [1, 0.3], C) : 0} />
          {stamped && (
            <div
              style={{
                position: "absolute",
                right: -40,
                top: -46,
                border: `4px solid ${AQUA}`,
                color: AQUA,
                padding: "6px 20px",
                borderRadius: 8,
                ...sans(44, AQUA, 800),
                transform: `rotate(-8deg) scale(${interpolate(f, [K.stamp, K.stamp + 5], [1.8, 1], { ...C, easing: out })})`,
                opacity: interpolate(f, [K.stamp, K.stamp + 2], [0, 1], C),
                background: "rgba(5,8,7,0.8)",
              }}
            >
              Official
            </div>
          )}
        </div>
        <div style={{ display: "flex", gap: 16, marginTop: 26, alignItems: "center" }}>
          <div
            style={{
              background: copied ? AQUA : PANEL,
              color: copied ? BG : FW,
              border: `1px solid ${copied ? AQUA : LINE}`,
              borderRadius: 12,
              padding: "14px 28px",
              fontFamily: "CutSaira",
              fontWeight: 800,
              fontSize: 28,
              letterSpacing: 1,
              textTransform: "uppercase",
              transform: `scale(${down ? 0.94 : 1})`,
              opacity: f >= 40 ? 1 : 0,
            }}
          >
            {copied ? "Copied ✓" : "Copy"}
          </div>
          <div style={{ ...mono(18, MUTE, 0.12), opacity: f >= 40 ? 1 : 0 }}>PUMP.FUN · TRADE ON AXIOM</div>
        </div>
      </div>
      {cur && (
        <div key={cur[0]} style={{ position: "absolute", left: 140, bottom: 120, ...sans(96, cur[2], 800), transform: `translateX(${interpolate(f, [cur[0], cur[0] + 5], [300, 0], { ...C, easing: out })}px)`, filter: mbFilter(interpolate(f, [cur[0], cur[0] + 5], [90, 0], C)) }}>
          {cur[1]}
        </div>
      )}
      {f >= 40 && f < K.copy + 10 && <Cursor x={cx} y={cy} down={down} />}
      <Flash at={K.type} len={5} color={AQUA} peak={0.25} />
      {words.map((w) => (
        <Flash key={w[0]} at={w[0]} len={3} peak={0.12} />
      ))}
      <Flash at={K.stamp} len={4} color={AQUA} peak={0.3} />
    </AbsoluteFill>
  );
};

const Breath: React.FC = () => (
  <AbsoluteFill style={{ background: "#000", alignItems: "center", justifyContent: "center" }}>
    <Typed text="ONLY OFFICIAL CA" at={0} cps={0.5} style={mono(26, AQUA, 0.3)} caret={false} />
  </AbsoluteFill>
);

const Final: React.FC<P> = ({ ca }) => {
  const f = useCurrentFrame();
  const parts = [0, 2, 4].map((d) => interpolate(f, [d, d + 7], [0, 1], { ...C, easing: out }));
  const sh = f < 7 ? (random(`f${f}`) - 0.5) * 26 : 0;
  return (
    <AbsoluteFill style={{ background: BG, alignItems: "center", justifyContent: "center", transform: `translate(${sh}px, ${sh * 0.5}px)` }}>
      <AbsoluteFill style={{ opacity: 0.7 }}>
        <Page cam={{ cx: 960, cy: 320, w: interpolate(f, [0, 120], [800, 740], C) }}>
          <Clip src="site/clips/hero.mp4" from={60} />
        </Page>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(5,8,7,1) 20%, rgba(5,8,7,0.35) 100%)" }} />
      <div style={{ display: "flex", alignItems: "center", gap: 30, transform: `scale(${interpolate(f, [0, 9], [1.2, 1], { ...C, easing: out })})` }}>
        <Logo size={130} parts={parts} />
        <div style={{ ...sans(170, FW, 800), letterSpacing: 4 }}>$FROST</div>
      </div>
      <div style={{ marginTop: 40, ...rise(f, 6, 20) }}>
        <CABox ca={ca} shown={ca.length} size={40} glow={0.5} />
      </div>
      <div style={{ ...serif(64, AQUA), marginTop: 34, ...focus(f, 14) }}>Clearance is issued, not bought.</div>
      <div style={{ ...mono(20, MUTE, 0.14), marginTop: 22, ...rise(f, 20, 10) }}>@FROSTLZERO · REQUEST CLEARANCE ON THE SITE</div>
      <div style={{ position: "absolute", bottom: 46, ...mono(15, FAINT, 0.08), textTransform: "none", opacity: interpolate(f, [30, 40], [0, 1], C) }}>
        A story, not a security product. Meme coins are risky. Not financial advice.
      </div>
      <Flash at={0} len={9} peak={1} />
    </AbsoluteFill>
  );
};

const sfx: [number, string, number][] = [
  [2, "whoosh", 0.35],
  [30, "pop", 0.45],
  [K.type, "hit", 0.45],
  [K.type + 1, "type", 0.5],
  [K.copy, "click", 0.9],
  [K.copy + 2, "pop", 0.45],
  [K.w1, "whoosh", 0.4],
  [K.w2, "whoosh", 0.4],
  [K.w3, "glitch", 0.4],
  [K.stamp, "stamp", 0.8],
  [K.breath - 12, "reverse", 0.6],
  [K.breath + 1, "type", 0.35],
  [K.final, "impact", 0.95],
  [K.final, "subdrop", 0.75],
  [K.final + 2, "ice", 0.4],
];

export const FrostCA: React.FC<P> = ({ ca }) => (
  <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
    <BlurDefs />
    <Sequence from={0} durationInFrames={K.breath}>
      <Main ca={ca} />
    </Sequence>
    <Sequence from={K.breath} durationInFrames={K.final - K.breath}>
      <Breath />
    </Sequence>
    <Sequence from={K.final}>
      <Final ca={ca} />
    </Sequence>
    <Grain />
    <Audio src={staticFile("audio/ca_edit.wav")} volume={(x) => interpolate(x, [0, 2, K.total - 15, K.total], [0, 0.9, 0.9, 0], C)} />
    {sfx.map(([at, file, vol], i) => (
      <Sequence key={i} from={at}>
        <Audio src={staticFile(`audio/${file}.mp3`)} volume={vol} />
      </Sequence>
    ))}
  </AbsoluteFill>
);

export const FrostCAComposition = () => (
  <Composition id="FrostCA" component={FrostCA} durationInFrames={K.total} fps={30} width={1920} height={1080} defaultProps={{ ca: "PASTE-THE-CA-HERE-xxxxxxxxxxxxxxxxxxxxxxpump" }} />
);
