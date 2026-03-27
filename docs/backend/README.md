# Skin model prediction API

Uses `final_skin_model_20.keras` to classify skin images (20 classes). The Next.js dashboard calls this API when you upload an image.

## Setup

From the **project root** (`health-ai-dashboard`):

```bash
# Create a virtual environment (recommended)
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS/Linux:
# source venv/bin/activate

# Install dependencies
pip install -r backend/requirements.txt
```

Ensure `final_skin_model_20.keras` is in the project root (same folder as `package.json`).

## Run the API

From the **project root**:

```bash
python backend/predict_api.py
```

- API: **http://localhost:5000**
- Health: `GET http://localhost:5000/health`
- Predict: `POST http://localhost:5000/predict` with JSON `{ "image": "<base64>" }` or form `file=<image>`

## Run the full project

1. **Terminal 1 – Python API**
   ```bash
   cd D:\Projects\health-ai-dashboard
   pip install -r backend/requirements.txt
   python backend/predict_api.py
   ```

2. **Terminal 2 – Next.js dashboard**
   ```bash
   cd D:\Projects\health-ai-dashboard
   npm install
   npm run dev
   ```

3. Open **http://localhost:3000** and upload a skin image. If the API is running, you get real model predictions; otherwise the app falls back to a mock result.

## Optional: custom API URL

Create `.env.local` in the project root:

```
NEXT_PUBLIC_PREDICT_API_URL=http://localhost:5000
```

Change the URL if your API runs on another host/port.

## Troubleshooting

**"Layer batch_normalization expects 1 input(s), but it received 2"**  
The model was likely saved with an older Keras/TF version. Try:

1. **Use legacy Keras (TensorFlow 2.16+)** – before running the API, set:
   ```bash
   set TF_USE_LEGACY_KERAS=1
   python backend/predict_api.py
   ```
   (On macOS/Linux use `export TF_USE_LEGACY_KERAS=1`.)

2. Or **re-save the model** with your current TensorFlow version after training, then run the API again.

If the model does not load, the API still starts: the dashboard will use a **mock result** when the prediction request fails, so you can keep using the app.
