import { useEffect, useRef, useState, useCallback } from "react";
import { T } from "./text";
import "./App.css";
import Gauge from "./Gauge";
import Car from "./Car";
import Odometer from "./Odometer";
import Similar from "./Similar";
import Negotiation from "./Negotiation";
import ShareCard from "./ShareCard";
import { apiFetch } from "./api.js";
import Splash from "./Splash";

const EMPTY = {
  brand: "", model: "", year: "", mileage: "", fuel: "", gearbox: "",
  fiscal_hp: "", color: "Red", condition: "Good", asking_price: "",
};

const isInt = (v, min, max) =>
  v !== "" && Number.isInteger(Number(v)) && Number(v) >= min && Number(v) <= max;

function validate(f) {
  const e = {};
  if (!f.brand) e.brand = T.err.brand;
  if (!f.model) e.model = T.err.model;
  if (!isInt(f.year, 1981, 2024)) e.year = T.err.year;
  if (!isInt(f.mileage, 1000, 600000)) e.mileage = T.err.mileage;
  if (!f.fuel) e.fuel = T.err.fuel;
  if (!f.gearbox) e.gearbox = T.err.gearbox;
  if (f.fiscal_hp !== "" && !isInt(f.fiscal_hp, 3, 25)) e.fiscal_hp = T.err.fiscal_hp;
  if (!isInt(f.asking_price, 10000, Infinity)) e.asking_price = T.err.asking_price;
  return e;
}

function Field({ id, label, hint, error, children }) {
  return (
    <div className="field">
      <label htmlFor={id}>
        {label} {hint && <span className="hint">({hint})</span>}
      </label>
      {children}
      {error && <p className="error" id={`${id}-err`}>{error}</p>}
    </div>
  );
}

export default function App() {
  const [opts, setOpts] = useState(null);
  const [apiErr, setApiErr] = useState("");
  const [f, setF] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [result, setResult] = useState(null);
  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(false);
  const resultsRef = useRef(null);
  const showResult = result && car && !loading;
  const [loadErr, setLoadErr] = useState(false);
  const [waking, setWaking] = useState(false);

  const load = useCallback(() => {
    setLoadErr(false);
    apiFetch("/options", undefined, setWaking)
      .then((r) => r.json())
      .then(setOpts)
      .catch(() => setLoadErr(true))
      .finally(() => setWaking(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const set = (k) => (e) => {
    const v = e.target.value;
    setF((p) => ({ ...p, [k]: v, ...(k === "brand" ? { model: "" } : {}) }));
  };

  const input = (k, type = "number", extra = {}) => (
    <input id={k} type={type} value={f[k]} onChange={set(k)}
      aria-invalid={!!errors[k]} aria-describedby={`${k}-err`} {...extra} />
  );

  const select = (k, list, disabled = false) => (
    <select id={k} value={f[k]} onChange={set(k)} disabled={disabled}
      aria-invalid={!!errors[k]} aria-describedby={`${k}-err`}>
      <option value="">{T.f.choose}</option>
      {list.map((x) => <option key={x} value={x}>{x}</option>)}
    </select>
  );

  async function submit(ev) {
    ev.preventDefault();
    const e = validate(f);
    setErrors(e);
    if (Object.keys(e).length) return;
    const body = {
      brand: f.brand, model: f.model, fuel: f.fuel, gearbox: f.gearbox,
      year: Number(f.year), mileage: Number(f.mileage),
      asking_price: Number(f.asking_price),
    };
    if (f.fiscal_hp !== "") body.fiscal_hp = Number(f.fiscal_hp);

    const started = Date.now();
    setLoading(true);
    if (window.matchMedia("(max-width: 859px)").matches)
      resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    try {
      const r = await apiFetch("/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }, setWaking);
      if (!r.ok) throw new Error();
      setResult(await r.json());
      setCar({ ...body, color: f.color, condition: f.condition });
      setApiErr("");
    } catch {
      setApiErr(T.err.api);
    } finally {
      setWaking(false);
      const left = 900 - (Date.now() - started);
      if (left > 0) await new Promise((res) => setTimeout(res, left));
      setLoading(false);
    }
  }

  if (!opts) return <Splash failed={loadErr} onRetry={load} />;
  
  return (
    <div className="page">
      <header>
        <p className="eyebrow">{T.eyebrow}</p>
        <h1>{T.title}</h1>
        <p>{T.subtitle}</p>
      </header>
      {waking && <p className="status" role="status">{T.waking}</p>}
      <main className="layout">
        <form className="panel" onSubmit={submit} noValidate>
          <h2 className="panel-title">{T.formTitle}</h2>
          <Field id="brand" label={T.f.brand} error={errors.brand}>
            {select("brand", opts ? Object.keys(opts.brands) : [])}
          </Field>
          <Field id="model" label={T.f.model} error={errors.model}>
            {select("model", opts && f.brand ? opts.brands[f.brand] : [], !f.brand)}
          </Field>
          <Field id="year" label={T.f.year} error={errors.year}>{input("year", "number", { min: 1981, max: 2024 })}</Field>
          <Field id="mileage" label={T.f.mileage} error={errors.mileage}>{input("mileage", "number", { min: 1000, max: 600000 })}</Field>
          <Field id="fuel" label={T.f.fuel} error={errors.fuel}>{select("fuel", opts ? opts.fuels : [])}</Field>
          <Field id="gearbox" label={T.f.gearbox} error={errors.gearbox}>{select("gearbox", opts ? opts.gearboxes : [])}</Field>
          <Field id="fiscal_hp" label={T.f.fiscal_hp} error={errors.fiscal_hp}>{input("fiscal_hp", "number", { min: 3, max: 25 })}</Field>
          <Field id="color" label={T.f.color} hint={T.colorNote}>{select("color", T.colors)}</Field>
          <Field id="condition" label={T.f.condition} hint={T.colorNote}>{select("condition", T.conditions)}</Field>
          <Field id="asking_price" label={T.f.asking_price} error={errors.asking_price}>{input("asking_price", "number", { min: 10000 })}</Field>
          <p className="note">{T.noteModel}</p>
          <button type="submit" disabled={loading}>{loading ? T.loading : T.submit}</button>
        </form>
        <section ref={resultsRef} className="results panel">
          <h2>{T.resultTitle}</h2>
          <Car color={f.color} condition={f.condition} driving={loading} />
          <Odometer km={f.mileage} />
          <div aria-live="polite">
            {apiErr && <p className="error">{apiErr}</p>}
            {loading ? <p className="status">{waking ? T.waking : T.loading}</p> : result ? <Gauge result={result} /> : <p>{T.resultEmpty}</p>}
          </div>
          {showResult && <ShareCard car={car} result={result} />}
          {showResult && <Negotiation car={car} result={result} />}
          {showResult && <Similar car={car} />}
        </section>
      </main>
      <footer>
        <p>{T.footer.copy}</p>
        <nav aria-label="Social links" className="f-links">
          {T.footer.links.map((l) => (
            <a key={l.label} href={l.url} target="_blank" rel="noreferrer">{l.label}</a>
          ))}
        </nav>
        <p className="f-data"><a href={T.footer.dataUrl} target="_blank" rel="noreferrer">{T.footer.data}</a></p>
      </footer>
    </div>
  );
}