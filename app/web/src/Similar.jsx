import { useEffect, useState } from "react";
import { T } from "./text";
import { API } from "./api.js";

const W = 420, H = 270, L = 52, R = 14, TOP = 14, B = 40;

function niceMax(v) {
  const p = 10 ** Math.floor(Math.log10(v));
  const m = v / p;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p;
}
const short = (n) => (n >= 1000 ? `${n / 1000}k` : `${n}`);

export default function Similar({ car }) {
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState(false);

  useEffect(() => {
    let live = true;
    setRows(null);
    setErr(false);
    const q = new URLSearchParams({ brand: car.brand, model: car.model, year: car.year });
    fetch(`${API}/similar?${q}`)
      .then((r) => { if (!r.ok) throw new Error(); return r.json(); })
      .then((d) => live && setRows(d))
      .catch(() => live && setErr(true));
    return () => { live = false; };
  }, [car.brand, car.model, car.year]);

  let body;
  if (err) body = <p className="error">{T.sim.error}</p>;
  else if (!rows) body = null;
  else if (rows.length === 0) body = <p className="note">{T.sim.empty}</p>;
  else {
    const xMax = niceMax(Math.max(car.mileage, ...rows.map((r) => r.mileage)));
    const yMax = niceMax(Math.max(car.asking_price, ...rows.map((r) => r.price)));
    const sx = (v) => L + (v / xMax) * (W - L - R);
    const sy = (v) => H - B - (v / yMax) * (H - B - TOP);
    const ticks = [0, 1, 2, 3, 4, 5];
    const ux = sx(car.mileage), uy = sy(car.asking_price);
    const right = ux > W * 0.65;

    body = (
      <>
        <p className="note">{T.sim.count(rows.length, car.year)}</p>
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={T.sim.alt(rows.length)} className="scatter">
          {ticks.map((t) => (
            <g key={t}>
              <line x1={L} x2={W - R} y1={sy((yMax * t) / 5)} y2={sy((yMax * t) / 5)} className="s-grid" />
              <text x={L - 6} y={sy((yMax * t) / 5) + 4} textAnchor="end" className="s-axis">{short((yMax * t) / 5)}</text>
              <text x={sx((xMax * t) / 5)} y={H - B + 16} textAnchor="middle" className="s-axis">{short((xMax * t) / 5)}</text>
            </g>
          ))}
          <text x={(L + W - R) / 2} y={H - 6} textAnchor="middle" className="s-label">{T.sim.x}</text>
          <text transform={`translate(12 ${(TOP + H - B) / 2}) rotate(-90)`} textAnchor="middle" className="s-label">{T.sim.y}</text>
          {rows.map((r, i) => (
            <circle key={i} cx={sx(r.mileage)} cy={sy(r.price)} r="4" className="s-dot">
              <title>{`${r.year} · ${r.mileage.toLocaleString("en-US")} km · ${r.price.toLocaleString("en-US")} TND`}</title>
            </circle>
          ))}
          <circle cx={ux} cy={uy} r="11" className="s-ring" />
          <circle cx={ux} cy={uy} r="6" className="s-you" />
          <text x={right ? ux - 16 : ux + 16} y={uy - 10} textAnchor={right ? "end" : "start"} className="s-you-label">{T.sim.you}</text>
        </svg>
      </>
    );
  }

  return (
    <div className="similar">
      <h3 className="sub-title">{T.sim.title}</h3>
      {body}
    </div>
  );
}