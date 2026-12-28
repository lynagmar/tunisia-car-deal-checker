import { useRef, useState } from "react";
import { toPng } from "html-to-image";
import { T } from "./text";
import Car from "./Car";
import Gauge from "./Gauge";

export default function ShareCard({ car, result }) {
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(false);

  async function save() {
    setBusy(true);
    setErr(false);
    try {
      const url = await toPng(ref.current, { pixelRatio: 2, cacheBust: true });
      const slug = `${car.brand}-${car.model}-${car.year}`.replace(/[^A-Za-z0-9]+/g, "-");
      const a = document.createElement("a");
      a.href = url;
      a.download = `deal-check-${slug}.png`;
      a.click();
    } catch {
      setErr(true);
    }
    setBusy(false);
  }

  return (
    <div className="share">
      <button type="button" onClick={save} disabled={busy}>
        {busy ? T.share.busy : T.share.button}
      </button>
      {err && <p className="error">{T.share.error}</p>}
      <div className="share-offscreen" aria-hidden="true">
        <div className="share-card" ref={ref}>
          <p className="eyebrow">{T.eyebrow}</p>
          <h2 className="share-title">{car.brand} {car.model} {car.year}</h2>
          <p className="note">{T.share.specs(car)}</p>
          <Car color={car.color} condition={car.condition} />
          <Gauge result={result} />
          <p className="share-foot">{T.share.foot}</p>
        </div>
      </div>
    </div>
  );
}