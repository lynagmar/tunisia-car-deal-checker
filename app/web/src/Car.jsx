import { useEffect, useId, useRef } from "react";
import { T } from "./text";

const BODY = "M 36 126 L 36 102 Q 36 94 46 92 L 70 88 L 104 58 Q 108 54 116 54 L 214 54 Q 226 54 234 62 L 268 90 L 338 98 Q 362 102 364 114 L 364 126 L 333 126 A 33 33 0 0 0 267 126 L 138 126 A 33 33 0 0 0 72 126 Z";
const FINISH = {
  Excellent: { sat: 1, gloss: 0.55, dull: 0, marks: 0 },
  Good: { sat: 0.95, gloss: 0.38, dull: 0.06, marks: 0 },
  Average: { sat: 0.8, gloss: 0.18, dull: 0.2, marks: 1 },
  Poor: { sat: 0.6, gloss: 0.04, dull: 0.38, marks: 2 },
};
const SCRATCHES = ["M 180 100 L 205 108", "M 190 96 L 198 99", "M 290 104 L 322 110",
  "M 120 112 L 140 108", "M 228 100 L 246 104", "M 60 108 L 78 104"];

function Wheel({ cx }) {
  return (
    <g className="wheel">
      <circle cx={cx} cy="126" r="26" fill="#0b0e14" />
      <circle cx={cx} cy="126" r="16" fill="#c9d1de" />
      {[0, 72, 144, 216, 288].map((a) => (
        <line key={a} x1={cx} y1="126" stroke="#5b6577" strokeWidth="3"
          x2={cx + 15 * Math.cos((a * Math.PI) / 180)} y2={126 + 15 * Math.sin((a * Math.PI) / 180)} />
      ))}
      <circle cx={cx} cy="126" r="5" fill="#2a3140" />
    </g>
  );
}

export default function Car({ color, condition, driving }) {
  const id = useId().replace(/:/g, "");
  const fill = T.colorHex[color] ?? "#9aa4b2";
  const fin = FINISH[condition] ?? FINISH.Good;
  const scratches = SCRATCHES.slice(0, fin.marks === 2 ? 6 : fin.marks === 1 ? 2 : 0);
  const ref = useRef(null);
  const st = useRef({ speed: 0, wheel: 0, road: 0, goal: 0, running: false });

  useEffect(() => {
    const s = st.current;
    s.goal = driving ? 1 : 0;
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame;
    s.running = true;
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      s.speed += (s.goal - s.speed) * (1 - Math.exp(-dt / (s.goal ? 0.35 : 0.5)));
      if (s.goal === 0 && s.speed < 0.01) s.speed = 0;
      s.wheel = (s.wheel + s.speed * 900 * dt) % 360;
      s.road = (s.road + s.speed * 320 * dt) % 64;
      el.style.setProperty("--wheel", `${s.wheel}deg`);
      el.style.setProperty("--road", `${-s.road}px`);
      if (s.goal === 0 && s.speed === 0) {
        s.running = false;
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      s.running = false;
    };
  }, [driving]);

  return (
    <figure ref={ref} className={`car${driving ? " driving" : ""}`}>
      <svg viewBox="0 0 400 170" role="img" aria-label={T.car.alt(color, condition)}>
        <defs>
          <clipPath id={`${id}c`}><path d={BODY} /></clipPath>
          <filter id={`${id}s`}><feColorMatrix type="saturate" values={fin.sat} /></filter>
          <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity={fin.gloss} />
            <stop offset="0.6" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <ellipse cx="200" cy="154" rx="170" ry="8" fill="#000" opacity="0.5" />
        <circle cx="105" cy="126" r="31" fill="#05080f" />
        <circle cx="300" cy="126" r="31" fill="#05080f" />
        <path d={BODY} fill={fill} filter={`url(#${id}s)`} style={{ transition: "fill 0.4s" }} />
        <g clipPath={`url(#${id}c)`}>
          <rect x="30" y="54" width="340" height="72" fill={`url(#${id}g)`} />
          <rect x="30" y="54" width="340" height="72" fill="#8b919c" opacity={fin.dull} />
          {fin.marks === 2 && <rect x="30" y="112" width="340" height="14" fill="#5a4630" opacity="0.3" />}
          {scratches.map((d) => <path key={d} d={d} stroke="#fff" strokeOpacity="0.45" strokeWidth="1.3" fill="none" />)}
        </g>
        <path d="M 92 86 L 112 62 L 150 62 L 150 86 Z" fill="#0d1726" />
        <path d="M 158 62 L 212 62 Q 220 62 226 68 L 250 86 L 158 86 Z" fill="#0d1726" />
        <path d="M 156 62 L 156 124 M 250 90 L 250 124" stroke="#000" strokeOpacity="0.35" fill="none" />
        <line x1="166" y1="94" x2="182" y2="94" stroke="#000" strokeOpacity="0.5" strokeWidth="3" strokeLinecap="round" />
        <path d="M 238 82 L 254 82 L 251 89 L 238 89 Z" fill="#161b26" />
        <path d="M 348 103 Q 362 106 364 113 L 350 113 Z" fill="#fde68a" />
        <rect x="36" y="100" width="7" height="14" rx="2" fill="#ef4444" />
        <Wheel cx={105} />
        <Wheel cx={300} />
      </svg>
      <figcaption>{T.car.caption(color, condition)} · {T.car.hint}</figcaption>
    </figure>
  );
}