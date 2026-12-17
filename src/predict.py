from pathlib import Path
import joblib
import pandas as pd

MODEL_PATH = Path(__file__).resolve().parent.parent / "models" / "price_model.joblib"
SUSPICIOUS_RATIO = 0.4
_bundle = None

def _load():
    global _bundle
    if _bundle is None:
        _bundle = joblib.load(MODEL_PATH)
    return _bundle

def predict(car):
    bundle = _load()
    row = dict(car)
    row["age"] = bundle["ref_year"] - row["year"]
    X = pd.DataFrame([row]).reindex(columns=bundle["columns"])
    mid = float(bundle["model"].predict(X)[0])
    low = mid * bundle["low_ratio"]
    high = mid * bundle["high_ratio"]
    result = {
        "fair_low": round(low),
        "fair_mid": round(mid),
        "fair_high": round(high)
    }

    asking = car.get("asking_price")
    if asking is not None:
        result["asking_price"] = asking
        result["gap_pct"] = round((asking / mid - 1) * 100, 1)

        if asking < low:
            result["verdict"] = "underpriced"
        elif asking > high:
            result["verdict"] = "overpriced"
        else:
            result["verdict"] = "fair"
            
        result["suspicious"] = asking < SUSPICIOUS_RATIO * mid
    return result