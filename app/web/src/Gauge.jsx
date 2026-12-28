import { useEffect, useId, useState } from "react";
import { T } from "./text";

const CX = 150, CY = 150, R = 110;
const fmt = (n) => Math.round(n).toLocaleString("en-US");

function point(frac, r = R) {
  const a = Math.PI * (1 - frac);
  return [CX + r * Math.cos(a), CY - r * Math.sin(a)];
}
function arc(f1, f2, r = R) {
  const [x1, y1] = point(f1, r);
  const [x2, y2] = point(f2, r);
  return `M ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2}`;
}

function describe(r) {
  const g = Math.abs(r.gap_pct);
  if (r.suspicious) return { cls: "warn", icon: "⚠", title: T.g.suspiciousTitle, text: T.g.suspiciousText };
  if (r.gap_pct > 100) return { cls: "warn", icon: "⚠", title: T.g.highTitle, text: T.g.highText };
  if (r.verdict === "overpriced") return { cls: "bad", icon: "▲", title: T.g.overpriced(g) };
  if (r.verdict === "underpriced") return { cls: "good", icon: "▼", title: T.g.underpriced(g) };
  const pos = (r.asking_price - r.fair_low) / (r.fair_high - r.fair_low);
  return { cls: "ok", icon: "✓", title: T.g.fair[pos < 1 / 3 ? 0 : pos > 2 / 3 ? 2 : 1] };
}

export default function Gauge({ result }) {
  const { fair_low: lo, fair_mid: mid, fair_high: hi, asking_price: ask, gap_pct: gap } = result;
  const max = Math.min(Math.max(hi * 1.5, ask * 1.1), hi * 2.5);
  const frac = (v) => Math.min(Math.max(v / max, 0), 1);
  const target = frac(ask) * 180;
  const uid = useId().replace(/:/g, "");

  const [deg, setDeg] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setDeg(target));
    return () => cancelAnimationFrame(id);
  }, [target]);

  const d = describe(result);
  const ticks = Array.from({ length: 11 }, (_, i) => i / 10);

  return (
    <div className="gauge">
      <svg viewBox="0 0 300 190" role="img"
        aria-label={`${T.g.range} ${fmt(lo)} to ${fmt(hi)} ${T.g.tnd}. ${T.g.asking} ${fmt(ask)} ${T.g.tnd}.`}>
        <defs>
          <filter id={`${uid}glow`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <path d={arc(0, 1)} className="g-track" />
        <path d={arc(frac(lo), frac(hi))} className="g-fair" filter={`url(#${uid}glow)`} />
        {ticks.map((t) => {
          const [x1, y1] = point(t, R + 10);
          const [x2, y2] = point(t, R + 16);
          return <line key={t} x1={x1} y1={y1} x2={x2} y2={y2} className="g-tick" />;
        })}
        <g className="g-needle" style={{ transform: `rotate(${deg}deg)` }}>
          <line x1={CX} y1={CY} x2={CX - 98} y2={CY} />
        </g>
        <circle cx={CX} cy={CY} r="9" className="g-hub" />
        <text x={CX} y="178" textAnchor="middle" className="g-value">{fmt(ask)} {T.g.tnd}</text>
      </svg>

      <div className={`verdict ${d.cls}`}>
        <span className="v-icon" aria-hidden="true">{d.icon}</span>
        <div>
          <p className="v-title">{d.title}</p>
          {d.text && <p className="v-text">{d.text}</p>}
          <p className="v-text">{T.g.gap(Math.abs(gap), gap >= 0 ? T.g.above : T.g.below, fmt(mid))}</p>
        </div>
      </div>

      {result.n_model !== undefined && (result.n_model < 30 || result.n_similar < 10) && (
        <div className="lowdata" role="note">
          <p className="v-title">{T.g.lowTitle}</p>
          <p className="v-text">{T.g.lowText(result.n_model, result.n_similar)}</p>
        </div>
      )}

      <dl className="facts">
        <div><dt>{T.g.range}</dt><dd>{fmt(lo)} – {fmt(hi)} {T.g.tnd}</dd></div>
        <div><dt>{T.g.asking}</dt><dd>{fmt(ask)} {T.g.tnd}</dd></div>
      </dl>
      <p className="note">{T.g.note}</p>
    </div>
  );
}