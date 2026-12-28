import { useState } from "react";
import { T } from "./text";

const fmt = (n) => Math.round(n).toLocaleString("en-US");
const round500 = (n) => Math.round(n / 500) * 500;

function Message({ lang, label, text, rtl }) {
  const [state, setState] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState(""), 2500);
  }
  return (
    <div className="msg">
      <div className="msg-head">
        <b>{label}</b>
      </div>
      <p className="msg-text" lang={lang} dir={rtl ? "rtl" : "ltr"}>{text}</p>
      <button type="button" className="ghost" onClick={copy}>
        {state === "copied" ? T.neg.copied : T.neg.copy}
      </button>
      {state === "failed" && <p className="error">{T.neg.failed}</p>}
    </div>
  );
}

export default function Negotiation({ car, result }) {
  const { fair_low, fair_mid, asking_price: ask, verdict, suspicious } = result;

  let body;
  if (suspicious) {
    body = <p className="note">{T.neg.suspText}</p>;
  } else if (verdict === "underpriced") {
    body = (
      <div className="neg-advice">
        <p className="v-title">{T.neg.underTitle}</p>
        <p className="v-text">{T.neg.underText}</p>
      </div>
    );
  } else if (result.gap_pct > 100) {
    body = <p className="note">{T.neg.highText}</p>;
  } else {
    const walk = Math.min(round500(fair_mid), ask);
    const open = Math.min(round500(fair_low), walk);
    const p = fmt(open);
    body = (
      <>
        {result.gap_pct > 30 && <p className="note">{T.neg.farText}</p>}
        <dl className="facts">
          <div><dt>{T.neg.open}</dt><dd>{p} {T.neg.tnd}</dd><span className="note">{T.neg.openHint}</span></div>
          <div><dt>{T.neg.walk}</dt><dd>{fmt(walk)} {T.neg.tnd}</dd><span className="note">{T.neg.walkHint}</span></div>
        </dl>
        <h4 className="msg-title">{T.neg.msgTitle}</h4>
        <Message lang="fr" label={T.neg.fr} text={T.msg.fr(car, p)} />
        <Message lang="en" label={T.neg.en} text={T.msg.en(car, p)} />
        <Message lang="aeb" label={T.neg.de} text={T.msg.de(car, p)} rtl />
      </>
    );
  }

  return (
    <div className="negotiation">
      <h3 className="sub-title">{T.neg.title}</h3>
      {body}
    </div>
  );
}