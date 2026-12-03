# MindScore AI — FastAPI Frontend

A responsive Vanilla HTML/CSS/JavaScript frontend for the supplied FastAPI mental-health prediction API.

## Run

1. Start your FastAPI backend:

```bash
py -m uvicorn main:app --reload
```

2. Keep the backend running at:

```text
http://127.0.0.1:8000
```

3. Open `index.html` in your browser.

4. Fill in all 12 fields and click **Predict mental health score**.

The frontend sends:

```text
POST http://127.0.0.1:8000/predict
```

with JSON keys matching the Pydantic model exactly.

## Important backend note

The backend code supplied in the request contains a few Python field-name mismatches that are unrelated to the frontend:

- The Pydantic fields are declared with capital letters (`Age`, `Gender`, `Country`, etc.), but the prediction function accesses lowercase attributes such as `data.country` and `data.age`.
- `PredictionResponse` declares `prediction_mental_health_score`, while the return statement uses `predicted_mental_health_score`.

If the code shown is exactly the code running on your machine, those issues need to be corrected in the backend for `/predict` to return successfully. The frontend itself does not modify your backend.
