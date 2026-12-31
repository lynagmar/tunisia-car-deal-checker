<div align="center">

<img src="docs/banner.svg" alt="Tunisia Car Deal Checker: a small car drives through a starry night" width="100%">

<br>

**Is the asking price of this used car fair?**<br>
A price range, a verdict and a ready-to-send message, built from real Tunisian listings.

⋆ ˚｡⋆୨୧⋆｡˚ ⋆

[![Open the live demo](https://img.shields.io/badge/open_the_live_demo-ffb020?style=for-the-badge)](https://tn-car-deal-checker.onrender.com/)

![Python](https://img.shields.io/badge/Python-3.12-1b1f4a?style=flat-square&logo=python&logoColor=ffb020)
![scikit-learn](https://img.shields.io/badge/scikit--learn-random_forest-1b1f4a?style=flat-square&logo=scikitlearn&logoColor=ffb020)
![FastAPI](https://img.shields.io/badge/FastAPI-1b1f4a?style=flat-square&logo=fastapi&logoColor=ffb020)
![React](https://img.shields.io/badge/React-Vite-1b1f4a?style=flat-square&logo=react&logoColor=ffb020)

<br>

<img src="docs/demo.gif" alt="Demo of the app" width="85%">

<br>
<img src="docs/sparkle.svg" width="320" alt="">

</div>

## A note from me

˚｡⋆ Hi, I'm Lyna. I don't know much about cars and that is exactly why I built this. When I imagine buying an used one, I don't want to be played by a seller who knows more than I do. So I asked the data what a fair price looks like. This project was also an opportunity for me to work on a real ML project that covers the whole chain: cleaning the data, a model, an API and an interface you can actually play with.

⋆ What surprised me most in this project is that color and condition did not help the model predict the price, and some "prices" in the listings were really deposits typed in by mistake, so the app warns about them.

<div align="center"><img src="docs/sparkle.svg" width="320" alt=""></div>

## What it does

<p>
⋆ <b>Fair range</b> · (low, middle, high) from brand, model, year, mileage, fuel, gearbox and, optionally, fiscal power<br>
⋆ <b>Price gauge</b> · an SVG speedometer with the fair range as an arc and a needle for the asking price<br>
⋆ <b>Live car</b> · an original illustration, color and finish follow your form<br>
⋆ <b>Odometer</b> · rolling digits that follow the mileage<br>
⋆ <b>Similar listings</b> ·  about 50 listings of the same model (year within 2 years) on a scatter chart, your car highlighted<br>
⋆ <b>Negotiation helper</b> · opening offer, walk-away price, messages in English, French and Tunisian Derja<br>
⋆ <b>Share card</b> · download your result as a PNG
</p>

It also warns you when a price looks like a **deposit or installment** (under 40 % of the fair price), like a **typo** (over double), or when a model has **few listings**.

<div align="center"><img src="docs/sparkle.svg" width="320" alt=""></div>

## Results

<div align="center">
<table>
<tr>
<td align="center"><h3>12.3 %</h3>median error<br><sub>baseline: 23.7 %</sub></td>
<td align="center"><h3>78 %</h3>of test listings<br>inside the fair range</td>
<td align="center"><h3>4,424</h3>cleaned listings<br><sub>82 % of 5,395</sub></td>
<td align="center"><h3>53</h3>brands</td>
</tr>
</table>
</div>

<details>
<summary><b>Model comparison</b> (5-fold cross-validation)</summary>

| Model | MAE (TND) | Median % error |
|---|---|---|
| Baseline (median of the model) | 17,360 | 23.7 |
| Linear regression | 13,140 | 18.0 |
| Gradient boosting | 11,316 | 17.4 |
| **Random forest** | **9,961** | **12.6** |

Kept: brand, model, age, mileage, fuel, gearbox, fiscal power. Engine size, body type, condition, color and location did not help. The fair range is the middle price × 0.755 and × 1.294 (80 % target, 78.4 % measured).
</details>

<div align="center"><img src="docs/sparkle.svg" width="320" alt=""></div>

## How it works

```mermaid
%%{init: {'theme':'base','themeVariables':{'primaryColor':'#1b1f4a','primaryTextColor':'#f4ecff','primaryBorderColor':'#ffb020','lineColor':'#9fb0c7'}}}%%
flowchart LR
    A[Kaggle listings] --> B[Cleaning notebook]
    B --> C[Modeling notebook]
    C --> D[(price_model.joblib)]
    D --> E[FastAPI]
    F[(Cleaned CSV)] --> E
    E --> G[React app]
```

<details>
<summary><b>Cleaning rules</b></summary>

- Duplicates and reposts removed; rows missing brand, model, year, mileage or price removed.
- Year 1981-2024. Mileage 1,000-600,000 km, values typed in thousands fixed, filler numbers removed.
- Price at least 10,000 TND; prices over 4× away from the same model's median removed.
- Fiscal power outside 3-25 set to missing.
</details>

<details>
<summary><b>API</b></summary>

| Route | Purpose |
|---|---|
| `GET /options` | brands with models, fuels, gearboxes |
| `POST /predict` | fair low / middle / high price, with `asking_price`, gap, verdict, suspicious flag |
| `GET /similar?brand=&model=&year=` | up to 50 similar listings |
| `GET /health` | health check |

Environment variables: `VITE_API_URL` (front end, build time) and `CORS_ORIGINS` (API).
</details>

<div align="center"><img src="docs/sparkle.svg" width="320" alt=""></div>

## Limits

- **"Fair" is a wide range** (about -25 % / +29 %), while the typical error is about 12 %.
- **Asking prices, not sold prices**, from about 4 months around 2024.
- The model can't see accidents, repairs, papers or real condition. Check the car before you pay.
- Rare models have few listings, and the app warns when a model has fewer than 30 listings or fewer than 10 within 2 years of your year.
- Color and condition change only the picture. Estimates are indicative, not financial advice.

<div align="center"><img src="docs/sparkle.svg" width="320" alt=""></div>

## Run it locally

Python 3.12 and Node 22. The trained model and cleaned data are included.

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements-api.txt
uvicorn app.api.main:app --reload
```
```powershell
cd app\web
npm install
npm run dev
```
Open http://localhost:5173. To rebuild the data and the model, put `TN_used_cars_data.csv` from Kaggle in `data/raw/`, install `requirements.txt` and run notebooks 02 and 03.

<div align="center"><img src="docs/sparkle.svg" width="320" alt=""></div>

## Credits

Data: [Tunisian Used Cars Data](https://www.kaggle.com/datasets/yosrizayani/tunisian-used-cars-data) by yosrizayani (Kaggle, MIT). The cleaned dataset here is derived from it.

<div align="center">

⋆ ˚｡⋆୨୧⋆｡˚ ⋆

**made with <3 by Lyna**<br>
[GitHub](https://github.com/lynagmar) · [LinkedIn](https://www.linkedin.com/in/lyna-gmar)

</div>