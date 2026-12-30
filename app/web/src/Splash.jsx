import { useEffect, useState } from "react";
import { T } from "./text";
import Car from "./Car";

export default function Splash({ failed, onRetry }) {
  const [s, setS] = useState(0);

  useEffect(() => {
    if (failed) return;
    setS(0);
    const id = setInterval(() => setS((x) => x + 1), 1000);
    return () => clearInterval(id);
  }, [failed]);

  return (
    <div className="splash" role="status" aria-live="polite">
      <div className="splash-box">
        <Car color="Red" condition="Excellent" driving={!failed} />
        <h1 className="splash-title">{failed ? T.splash.failTitle : T.splash.title}</h1>
        <p className="note">{failed ? T.splash.failSub : T.splash.sub}</p>
        {failed ? (
          <button type="button" onClick={onRetry}>{T.splash.retry}</button>
        ) : (
          <>
            <div className="bar" aria-hidden="true"><span /></div>
            <p className="splash-time">{T.splash.seconds(s)}</p>
          </>
        )}
      </div>
    </div>
  );
}