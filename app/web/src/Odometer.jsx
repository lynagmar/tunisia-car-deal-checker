import { T } from "./text";

const DIGITS = "0123456789".split("");

export default function Odometer({ km }) {
  const n = Math.min(Math.max(Math.floor(Number(km) || 0), 0), 999999);
  const padded = String(n).padStart(6, "0");

  return (
    <div className="odo" role="img" aria-label={T.odo.label(n.toLocaleString("en-US"))}>
      <span className="odo-title" aria-hidden="true">{T.odo.title}</span>
      <div className="odo-row" aria-hidden="true">
        {[...padded].map((d, i) => (
          <span className="odo-digit" key={i}>
            <span className="odo-strip" style={{ transform: `translateY(calc(${d} * -1.4em))` }}>
              {DIGITS.map((x) => <span key={x}>{x}</span>)}
            </span>
          </span>
        ))}
        <span className="odo-unit">km</span>
      </div>
    </div>
  );
}