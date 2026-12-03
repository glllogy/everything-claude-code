import React from "react";
import { AbsoluteFill, Composition, Easing, Img, Sequence, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import {
  ALERT, AQUA, BG, BlurDefs, C, Clip, DIM, FAINT, FW, Flash, Grain, ICE, LINE, Leak, Logo, MUTE, PANEL, Page, Photo, Shot, Tag, Typed, Words,
  camAt, focus, mbFilter, mono, out, pop, rise, sans, serif,
} from "./Cut";

// music: score 31.13s -> 43.62s, 0.4s of silence, then the tail. beat n = 18n frames.
const L = { open: 0, card: 72, tiers: 108, clock: 234, hits: 270, breath: 374, live: 386, total: 506 };

const TIERS: [string, string][] = [
  ["CRYO-1", "any"],
  ["CRYO-2", "≥ 1"],
  ["CRYO-3", "≥ 100K"],
  ["CRYO-4", "≥ 1M"],
  ["CRYO-5", "≥ 10M"],
];

// 0-72: twelve files, one a night
const Open: React.FC = () => {
  const f = useCurrentFrame();
  const lit = Math.min(12, Math.floor(interpolate(f, [38, 66], [0, 12], C)));
  return (
    <AbsoluteFill style={{ background: BG }}>
      <AbsoluteFill style={{ opacity: 0.6 }}>
        <Page cam={{ cx: 960, cy: 330, w: interpolate(f, [0, 72], [860, 760], C) }}>
          <Clip src="site/clips/hero.mp4" />
        </Page>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(5,8,7,1) 20%, rgba(5,8,7,0.35) 100%)" }} />
      <div style={{ position: "absolute", left: 140, top: 300 }}>
        <Tag style={rise(f, 2, 12)}>FROST PROTOCOL · THE ARCHIVE</Tag>
        <div style={{ ...sans(170, FW, 800), marginTop: 26, transform: `translateX(${interpolate(f, [4, 10], [400, 0], { ...C, easing: out })}px)`, filter: mbFilter(interpolate(f, [4, 10], [100, 0], C)), opacity: f >= 4 ? 1 : 0 }}>Twelve files.</div>
        <div style={{ ...serif(170, AQUA), ...focus(f, 36, 10) }}>One a night.</div>
      </div>
      <div style={{ position: "absolute", left: 140, right: 140, bottom: 110, display: "flex", gap: 12 }}>
        {Array.from({ length: 12 }, (_, i) => (
          <div key={i} style={{ flex: 1 }}>
            <div style={{ height: 6, borderRadius: 3, background: i < lit ? AQUA : "rgba(210,232,224,0.12)", boxShadow: i === lit - 1 ? `0 0 16px ${AQUA}` : undefined }} />
            <div style={{ ...mono(13, i < lit ? MUTE : FAINT, 0.08), marginTop: 10 }}>DEC {i + 1}</div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// 72-108: the card (hit)
const Card: React.FC = () => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, 7], [1.3, 1], { ...C, easing: out });
  const sh = f < 6 ? (random(`k${f}`) - 0.5) * 24 : 0;
  return (
    <AbsoluteFill style={{ background: BG }}>
      <AbsoluteFill style={{ transform: `scale(${s}) translate(${sh}px, ${sh * 0.4}px)` }}>
        <Page cam={{ cx: 1233, cy: 357, w: interpolate(f, [0, 36], [860, 800], C) }}>
          <Shot src="site/hi/clearance.png" />
          <div style={{ position: "absolute", left: 1418, top: 409, width: 150, height: 28, backdropFilter: "blur(5px)", background: "rgba(8,20,16,0.6)" }} />
        </Page>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(5,8,7,0.95) 0%, rgba(5,8,7,0) 35%)" }} />
      <div style={{ position: "absolute", left: 140, bottom: 80, ...rise(f, 6, 20) }}>
        <div style={sans(64)}>Your X handle issues the card.</div>
      </div>
      <Flash at={0} len={6} peak={0.9} />
    </AbsoluteFill>
  );
};

// 108-234: levels on the beat
const Tiers: React.FC = () => {
  const f = useCurrentFrame();
  const steps = [18, 36, 54, 72, 90];
  const lvl = steps.filter((s) => f >= s).length;
  const X = 780;
  const stepW = 200;
  const flip = 108;
  return (
    <AbsoluteFill style={{ background: BG }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 75% 100%, rgba(61,255,192,0.16), rgba(0,0,0,0) 60%)" }} />
      <div style={{ position: "absolute", left: 140, top: 150 }}>
        <Tag style={{ marginBottom: 22 }}>CLEARANCE LEVEL</Tag>
        {f < flip ? (
          <>
            <Words text="Your $FROST" at={2} per={3} style={sans(110)} />
            <Words text="sets the level." at={8} per={3} style={sans(110, AQUA)} />
          </>
        ) : (
          <>
            <div style={sans(110)}>Issued,</div>
            <div style={{ ...serif(124, AQUA), ...focus(f, flip, 8) }}>not bought.</div>
          </>
        )}
      </div>
      {TIERS.map(([n, req], k) => {
        const on = k < lvl;
        const h = 110 + k * 130;
        return (
          <div key={k} style={{ position: "absolute", left: X + k * (stepW + 16), bottom: 120, width: stepW }}>
            <div style={{ ...sans(34, on ? FW : FAINT, 700), marginBottom: 8 }}>{n}</div>
            <div style={{ ...mono(20, on ? AQUA : FAINT, 0.06), marginBottom: 14 }}>{req}</div>
            <div
              style={{
                height: on ? h * interpolate(f, [steps[k], steps[k] + 6], [0.6, 1], { ...C, easing: out }) : h,
                borderRadius: "10px 10px 0 0",
                background: on ? `linear-gradient(180deg, ${AQUA}, rgba(61,255,192,0.12))` : "rgba(210,232,224,0.05)",
                border: `1px solid ${on ? AQUA : LINE}`,
                boxShadow: on && k === lvl - 1 ? `0 0 44px ${AQUA}` : undefined,
              }}
            />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 140, bottom: 56, ...mono(15, DIM, 0.08) }}>READ-ONLY · YOUR CARD READS WHAT YOU HOLD</div>
      {steps.map((s) => (
        <Flash key={s} at={s} len={3} color={AQUA} peak={0.08} />
      ))}
    </AbsoluteFill>
  );
};

// 234-270: the clock (hit)
const Clock: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: BG }}>
      <Page cam={camAt(f, [[0, { cx: 960, cy: 470, w: 1250 }], [36, { cx: 960, cy: 470, w: 1120 }]], Easing.linear)}>
        <Clip src="site/clips/deepfreeze.mp4" from={30} />
      </Page>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 110, textAlign: "center", ...rise(f, 4, 20) }}>
        <span style={{ background: AQUA, color: BG, padding: "14px 30px", borderRadius: 10, ...sans(40, BG, 800) }}>Jan 1 · 00:00 · your time</span>
      </div>
      <Flash at={0} len={5} peak={0.6} />
    </AbsoluteFill>
  );
};

// 270-374: four hits, then the build
const Hits: React.FC = () => {
  const f = useCurrentFrame();
  const cards: [number, React.ReactNode, string][] = [
    [0, <div style={sans(230, FW, 800)}>The last</div>, BG],
    [18, <div style={sans(230, FW, 800)}>layer</div>, BG],
    [36, <div style={serif(280, BG)}>commits.</div>, AQUA],
  ];
  if (f < 54) {
    const idx = f >= 36 ? 2 : f >= 18 ? 1 : 0;
    const [at, node, bg] = cards[idx];
    const lf = f - at;
    return (
      <AbsoluteFill style={{ background: bg, alignItems: "center", justifyContent: "center" }}>
        <div style={{ transform: `scale(${interpolate(lf, [0, 18], [1.08, 1], C)})`, filter: mbFilter(interpolate(lf, [0, 4], [90, 0], C)) }}>{node}</div>
      </AbsoluteFill>
    );
  }
  // 54-104: the site freezes over (rehearsal screen), push in
  const lf = f - 54;
  const sh = lf < 6 ? (random(`h${lf}`) - 0.5) * 26 : 0;
  return (
    <AbsoluteFill style={{ transform: `translate(${sh}px, ${sh * 0.5}px)` }}>
      <Page cam={camAt(lf, [[0, { cx: 960, cy: 470, w: 1500 }], [50, { cx: 960, cy: 430, w: 900 }]], Easing.in(Easing.quad))}>
        <Shot src="site/hi/zero.png" />
      </Page>
      <Flash at={0} len={6} peak={0.9} />
    </AbsoluteFill>
  );
};

const Breath: React.FC = () => (
  <AbsoluteFill style={{ background: "#000", alignItems: "center", justifyContent: "center" }}>
    <Typed text="STATUS: LIVE" at={0} cps={0.6} style={mono(28, AQUA, 0.3)} caret={false} />
  </AbsoluteFill>
);

// 386-506: $FROST is live
const Live: React.FC = () => {
  const f = useCurrentFrame();
  const parts = [0, 2, 4].map((d) => interpolate(f, [d, d + 7], [0, 1], { ...C, easing: out }));
  const sh = f < 8 ? (random(`l${f}`) - 0.5) * 30 : 0;
  return (
    <AbsoluteFill style={{ background: BG, transform: `translate(${sh}px, ${sh * 0.5}px)` }}>
      <AbsoluteFill style={{ opacity: 0.75 }}>
        <Page cam={{ cx: 960, cy: 320, w: interpolate(f, [0, 120], [820, 760], C) }}>
          <Clip src="site/clips/hero.mp4" from={40} />
        </Page>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(5,8,7,1) 18%, rgba(5,8,7,0.25) 100%)" }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 40, transform: `scale(${interpolate(f, [0, 10], [1.25, 1], { ...C, easing: out })})` }}>
          <Logo size={190} parts={parts} />
          <div style={{ ...sans(230, FW, 800), letterSpacing: 6 }}>$FROST</div>
        </div>
        <div style={{ ...serif(150, AQUA), marginTop: 6, ...focus(f, 8, 10) }}>is live.</div>
        <div style={{ display: "flex", gap: 16, marginTop: 50, ...rise(f, 22, 16) }}>
          {["CA ↓ in the post", "Request clearance", "@Frostlzero"].map((t, i) => (
            <div key={i} style={{ border: `1px solid ${i === 0 ? AQUA : LINE}`, background: i === 0 ? AQUA : PANEL, color: i === 0 ? BG : FW, borderRadius: 12, padding: "15px 28px", fontFamily: "CutSaira", fontWeight: 700, fontSize: 30 }}>
              {t}
            </div>
          ))}
        </div>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 50, textAlign: "center", ...mono(15, FAINT, 0.08), textTransform: "none", opacity: interpolate(f, [40, 50], [0, 1], C) }}>
        A story, not a security product. Clearance is read-only.
      </div>
      <Flash at={0} len={9} peak={1} />
    </AbsoluteFill>
  );
};

const sfx: [number, string, number][] = [
  [2, "whoosh", 0.4],
  [36, "whoosh", 0.3],
  [40, "data", 0.25],
  [L.card, "impact", 0.65],
  [L.tiers, "swipe", 0.4],
  [L.tiers + 18, "lvl", 0.35],
  [L.tiers + 36, "lvl", 0.4],
  [L.tiers + 54, "lvl", 0.45],
  [L.tiers + 72, "lvl", 0.5],
  [L.tiers + 90, "lvl", 0.55],
  [L.tiers + 108, "stamp", 0.6],
  [L.clock, "hit", 0.5],
  [L.hits, "hit", 0.45],
  [L.hits + 18, "hit", 0.45],
  [L.hits + 36, "braam", 0.55],
  [L.hits + 54, "ice", 0.5],
  [L.breath - 14, "reverse", 0.7],
  [L.breath + 1, "type", 0.4],
  [L.live, "impact", 0.95],
  [L.live, "subdrop", 0.8],
  [L.live + 2, "ice", 0.4],
];

export const FrostLive: React.FC = () => (
  <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
    <BlurDefs />
    <Sequence from={L.open} durationInFrames={L.card}>
      <Open />
    </Sequence>
    <Sequence from={L.card} durationInFrames={L.tiers - L.card}>
      <Card />
    </Sequence>
    <Sequence from={L.tiers} durationInFrames={L.clock - L.tiers}>
      <Tiers />
    </Sequence>
    <Sequence from={L.clock} durationInFrames={L.hits - L.clock}>
      <Clock />
    </Sequence>
    <Sequence from={L.hits} durationInFrames={L.breath - L.hits}>
      <Hits />
    </Sequence>
    <Sequence from={L.breath} durationInFrames={L.live - L.breath}>
      <Breath />
    </Sequence>
    <Sequence from={L.live}>
      <Live />
    </Sequence>
    <Leak at={10} len={50} peak={0.25} />
    <Grain />
    <Audio src={staticFile("audio/launch_edit.wav")} volume={(x) => interpolate(x, [0, 2, L.total - 15, L.total], [0, 0.9, 0.9, 0], C)} />
    {sfx.map(([at, file, vol], i) => (
      <Sequence key={i} from={at}>
        <Audio src={staticFile(`audio/${file}.mp3`)} volume={vol} />
      </Sequence>
    ))}
  </AbsoluteFill>
);

// ---------- static poster ----------
export const FrostPoster: React.FC = () => (
  <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
    <AbsoluteFill style={{ opacity: 0.85 }}>
      <Page cam={{ cx: 960, cy: 290, w: 700 }}>
        <Shot src="site/hi/hero.png" />
      </Page>
    </AbsoluteFill>
    <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(5,8,7,0.97) 0%, rgba(5,8,7,0.75) 45%, rgba(5,8,7,0.2) 100%)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(5,8,7,0.95) 0%, rgba(5,8,7,0) 40%)" }} />
    {/* the real card from the site, tilted */}
    <div style={{ position: "absolute", right: 110, top: 190, width: 760, height: 476, borderRadius: 22, overflow: "hidden", transform: "perspective(1600px) rotateY(-14deg) rotateX(4deg) rotate(2deg)", boxShadow: `0 50px 120px rgba(0,0,0,0.7), 0 0 80px rgba(61,255,192,0.18)` }}>
      <div style={{ position: "absolute", width: 1920, height: 1080, left: -929 * 1.25, top: -167 * 1.25, transform: "scale(1.25)", transformOrigin: "0 0" }}>
        <Img src={staticFile("site/hi/clearance.png")} style={{ width: 1920, height: 1080 }} />
        <div style={{ position: "absolute", left: 1418, top: 409, width: 150, height: 28, backdropFilter: "blur(5px)", background: "rgba(8,20,16,0.6)" }} />
      </div>
    </div>
    <div style={{ position: "absolute", left: 130, top: 130 }}>
      <Tag>FROST PROTOCOL · ON SOLANA</Tag>
      <div style={{ display: "flex", alignItems: "center", gap: 30, marginTop: 40 }}>
        <Logo size={130} />
        <div style={{ ...sans(170, FW, 800), letterSpacing: 4 }}>$FROST</div>
      </div>
      <div style={serif(150, AQUA)}>is live.</div>
      <div style={{ ...sans(40, ICE, 600), marginTop: 40, lineHeight: 1.3, textTransform: "none", letterSpacing: 0.3 }}>
        Twelve files. One a night.
        <br />
        Jan 1, midnight, the last layer commits.
      </div>
    </div>
    <div style={{ position: "absolute", left: 130, right: 130, bottom: 150, display: "flex", gap: 14 }}>
      {TIERS.map(([n, req], k) => (
        <div key={k} style={{ flex: 1 }}>
          <div style={{ height: 8, borderRadius: 4, background: AQUA, opacity: 0.25 + k * 0.18, boxShadow: k === 4 ? `0 0 20px ${AQUA}` : undefined }} />
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 14 }}>
            <span style={{ ...sans(30, FW, 700) }}>{n}</span>
            <span style={mono(20, AQUA, 0.04)}>{req}</span>
          </div>
        </div>
      ))}
    </div>
    <div style={{ position: "absolute", left: 130, right: 130, bottom: 60, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <div style={{ ...sans(34, FW, 700), textTransform: "none" }}>
        Clearance is issued, <span style={{ ...serif(40, AQUA) }}>not bought.</span>
      </div>
      <div style={{ display: "flex", gap: 14 }}>
        <div style={{ background: AQUA, color: BG, borderRadius: 10, padding: "10px 22px", fontFamily: "CutSaira", fontWeight: 800, fontSize: 24 }}>CA ↓</div>
        <div style={{ border: `1px solid ${LINE}`, background: PANEL, color: FW, borderRadius: 10, padding: "10px 22px", fontFamily: "CutSaira", fontWeight: 700, fontSize: 24 }}>@Frostlzero</div>
      </div>
    </div>
    <Grain />
  </AbsoluteFill>
);

export const FrostLiveComposition = () => (
  <>
    <Composition id="FrostLive" component={FrostLive} durationInFrames={L.total} fps={30} width={1920} height={1080} />
    <Composition id="FrostPoster" component={FrostPoster} durationInFrames={1} fps={30} width={1920} height={1080} />
  </>
);
