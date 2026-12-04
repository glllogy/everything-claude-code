import React from "react";
import { AbsoluteFill, Composition, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { ALERT, AQUA, BG, C, Clip, DIM, FAINT, FW, Flash, Grain, ICE, LINE, Logo, MUTE, NEON, PANEL, Page, Tag, camAt, focus, mono, rise, sans, serif } from "./Cut";

const Lock: React.FC<{ size?: number; color?: string }> = ({ size = 16, color = FAINT }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round">
    <rect x="4" y="9" width="12" height="9" rx="2" />
    <path d="M7 9V6.5a3 3 0 0 1 6 0V9" />
  </svg>
);

const Step: React.FC<{ n: string; title: React.ReactNode; body: string; children: React.ReactNode }> = ({ n, title, body, children }) => (
  <div style={{ flex: 1, background: PANEL, border: `1px solid ${LINE}`, borderRadius: 20, padding: "34px 32px", display: "flex", flexDirection: "column" }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
      <span style={{ ...sans(64, AQUA, 600), letterSpacing: 0 }}>{n}</span>
      <span style={mono(14, DIM)}>STEP</span>
    </div>
    <div style={{ height: 210, margin: "26px 0", borderRadius: 14, background: "#070b0a", border: `1px solid ${LINE}`, display: "flex", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden" }}>{children}</div>
    <div style={{ ...sans(36, FW, 700), lineHeight: 1.08 }}>{title}</div>
    <div style={{ fontFamily: "CutSaira", fontSize: 23, color: MUTE, marginTop: 14, lineHeight: 1.4 }}>{body}</div>
  </div>
);

export const HowItWorks: React.FC = () => (
  <AbsoluteFill style={{ background: BG, padding: "90px 110px" }}>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 0%, rgba(61,255,192,0.12), rgba(0,0,0,0) 55%)" }} />
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
      <div>
        <Tag>FROST PROTOCOL · FIELD MANUAL</Tag>
        <div style={{ display: "flex", alignItems: "baseline", gap: 28, marginTop: 22 }}>
          <div style={sans(104, FW, 800)}>How FROST</div>
          <div style={serif(110, AQUA)}>works.</div>
        </div>
      </div>
      <Logo size={86} />
    </div>
    <div style={{ display: "flex", gap: 26, marginTop: 56, flex: 1 }}>
      <Step n="01" title="Get your card" body="Drop your X handle on the site. A clearance card is issued on the spot.">
        <div style={{ width: 300 }}>
          <div style={{ ...mono(11, MUTE), marginBottom: 8 }}>YOUR X HANDLE</div>
          <div style={{ display: "flex", gap: 8 }}>
            <div style={{ flex: 1, height: 46, border: `1.5px solid ${AQUA}`, borderRadius: 8, display: "flex", alignItems: "center", padding: "0 12px", fontFamily: "CutAzeret", fontSize: 19, color: FW }}>
              <span style={{ color: AQUA, marginRight: 8 }}>@</span>operative
            </div>
            <div style={{ width: 74, height: 46, borderRadius: 8, background: AQUA, display: "flex", alignItems: "center", justifyContent: "center", ...sans(16, BG, 800) }}>ISSUE</div>
          </div>
        </div>
      </Step>
      <Step n="02" title="Hold to go deeper" body="Your $FROST balance sets the level. CRYO-1 to CRYO-5.">
        <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 160 }}>
          {[40, 64, 92, 122, 156].map((h, i) => (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
              <div style={{ width: 46, height: h, borderRadius: "6px 6px 0 0", background: `linear-gradient(180deg, ${AQUA}, rgba(61,255,192,0.12))`, opacity: 0.35 + i * 0.16, boxShadow: i === 4 ? `0 0 20px ${AQUA}` : undefined }} />
              <div style={mono(10, MUTE, 0.04)}>CRYO-{i + 1}</div>
            </div>
          ))}
        </div>
      </Step>
      <Step n="03" title="One file a night" body="Twelve declassified files. A new one unseals every night at 00:00 UTC.">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 44px)", gap: 8 }}>
          {Array.from({ length: 12 }, (_, i) => (
            <div key={i} style={{ height: 52, borderRadius: 6, border: `1px solid ${i < 2 ? AQUA : i === 2 ? ALERT : LINE}`, background: i < 2 ? "rgba(61,255,192,0.16)" : "transparent", display: "flex", alignItems: "center", justifyContent: "center", ...mono(12, i < 2 ? FW : i === 2 ? ALERT : FAINT, 0) }}>
              {i < 3 ? String(i + 1).padStart(2, "0") : <Lock size={14} />}
            </div>
          ))}
        </div>
      </Step>
      <Step n="04" title={<>Absolute Zero</>} body="Jan 1, midnight your time. The last layer commits and the site freezes over.">
        <div style={{ textAlign: "center" }}>
          <div style={{ ...mono(12, AQUA, 0.2), marginBottom: 8 }}>L5 · COMMIT ONCE</div>
          <div style={{ fontFamily: "CutSaira", fontWeight: 300, fontStretch: "112%", fontSize: 92, color: FW, letterSpacing: 2 }}>00:00</div>
          <div style={mono(12, MUTE, 0.16)}>1 JANUARY · YOUR TIME</div>
        </div>
      </Step>
    </div>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 40 }}>
      <div style={{ ...sans(32, ICE, 600), textTransform: "none" }}>
        Read-only. The card just <span style={serif(38, AQUA)}>reads what you hold.</span>
      </div>
      <div style={{ ...mono(16, DIM, 0.12) }}>@FROSTLZERO</div>
    </div>
    <Grain />
  </AbsoluteFill>
);

// ---------- terminal walk-through (real site recording) ----------
const T = { end: 250, total: 320 };
const Cap: React.FC<{ at: number; to: number; cmd: string; txt: string }> = ({ at, to, cmd, txt }) => {
  const f = useCurrentFrame();
  if (f < at || f > to) return null;
  return (
    <div style={{ position: "absolute", right: 90, top: 120, background: "rgba(11,17,15,0.92)", border: `1px solid ${AQUA}`, borderRadius: 14, padding: "20px 28px", boxShadow: "0 20px 60px rgba(0,0,0,0.6)", ...rise(f, at, 20, 8), opacity: interpolate(f, [at, at + 4, to - 4, to], [0, 1, 1, 0], C) }}>
      <div style={{ fontFamily: "CutAzeret", fontSize: 34, color: AQUA }}>$ {cmd}</div>
      <div style={{ ...serif(42, FW), marginTop: 6 }}>{txt}</div>
    </div>
  );
};
export const TermClip: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camAt(f, [
    [0, { cx: 420, cy: 860, w: 800 }],
    [32, { cx: 420, cy: 860, w: 800 }],
    [46, { cx: 420, cy: 430, w: 800 }],
    [80, { cx: 420, cy: 440, w: 800 }],
    [92, { cx: 420, cy: 860, w: 800 }],
    [126, { cx: 420, cy: 860, w: 800 }],
    [138, { cx: 420, cy: 640, w: 800 }],
    [176, { cx: 420, cy: 650, w: 800 }],
    [186, { cx: 420, cy: 860, w: 800 }],
    [212, { cx: 420, cy: 860, w: 800 }],
    [224, { cx: 430, cy: 760, w: 840 }],
    [T.end, { cx: 430, cy: 760, w: 860 }],
  ]);
  return (
    <AbsoluteFill style={{ background: BG }}>
      <Sequence durationInFrames={T.end}>
        <Page cam={cam}>
          <Clip src="site/clips/terminal.mp4" />
        </Page>
        <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(5,8,7,0) 55%, rgba(5,8,7,0.6) 100%)" }} />
        <Cap at={40} to={86} cmd="scan" txt="Sweeps all 14 glacier nodes." />
        <Cap at={132} to={180} cmd="freeze GLC-08" txt="Locks the target. Frost depth 1 → 6." />
        <Cap at={218} to={T.end} cmd="decrypt 01" txt="Opens a declassified file." />
        <div style={{ position: "absolute", left: 60, top: 50, ...mono(18, AQUA, 0.2) }}>FROST OS V4.1 · LIVE ON THE SITE</div>
      </Sequence>
      <Sequence from={T.end}>
        <End />
      </Sequence>
      <Grain />
      <Audio src={staticFile("audio/term_edit.wav")} volume={(x) => interpolate(x, [0, 3, T.total - 20, T.total], [0, 0.6, 0.6, 0], C)} />
      {[
        [12, "type", 0.5],
        [92, "type", 0.5],
        [138, "alarm", 0.2],
        [146, "freeze", 0.4],
        [186, "type", 0.5],
        [222, "paper", 0.4],
        [T.end, "impact", 0.6],
      ].map(([at, s, v], i) => (
        <Sequence key={i} from={at as number}>
          <Audio src={staticFile(`audio/${s}.mp3`)} volume={v as number} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
const End: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: BG, alignItems: "center", justifyContent: "center" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 110%, rgba(61,255,192,0.16), rgba(0,0,0,0) 55%)" }} />
      <div style={{ fontFamily: "CutAzeret", fontSize: 44, color: MUTE, ...rise(f, 2, 14) }}>
        operative@frost:~$ <span style={{ color: FW }}>help</span>
      </div>
      <div style={{ ...serif(120, AQUA), marginTop: 26, ...focus(f, 8) }}>Operatives only.</div>
      <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 40, ...rise(f, 16, 14) }}>
        <Logo size={56} />
        <div style={{ ...sans(52, FW, 800), letterSpacing: 6 }}>FROST</div>
        <div style={{ ...mono(18, NEON, 0.14), marginLeft: 16 }}>@FROSTLZERO</div>
      </div>
      <Flash at={0} len={6} peak={0.6} />
    </AbsoluteFill>
  );
};

export const PostsComposition = () => (
  <>
    <Composition id="HowItWorks" component={HowItWorks} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="TermClip" component={TermClip} durationInFrames={T.total} fps={30} width={1920} height={1080} />
  </>
);
