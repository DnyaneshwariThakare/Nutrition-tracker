# NutriSattva — AI-Powered Nutrition & Food Tracker

A responsive Vue 3 + Vite nutrition tracking web application designed for Indian homemade meals and everyday global foods.

## Architecture

- **Frontend:** Vue 3 (Composition API), ES6+ JavaScript, Vite, Vue Router (hash history for GitHub Pages compatibility), Pinia, and CSS3.
- **Nutrition Data:**
  - **USDA FoodData Central API** for verified global foods, macros, sugar, sodium, and micronutrients.
  - **Indian Recipe Engine (`IFCT 2017 NIN` + `USDA`)** that dynamically calculates dish nutrition from editable ingredient gram weights (never hardcoded fake dish totals).
- **AI Food Recognition:** **Google Gemini Flash** via an optional **Cloudflare Worker** proxy (`worker/src/index.js`). Gemini identifies foods, quantities, and gram estimates; nutrition is always computed from verified recipes or USDA.
- **Persistence:** Browser `localStorage` for user profile, custom recipes, daily meal logs, and food history (with strict secret stripping so API keys are never stored in `localStorage`).

## Local Development

### 1. Frontend

```bash
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173`.

### 2. Optional AI Vision Worker (for Gemini Food Photo Recognition)

```bash
cd worker
cp .dev.vars.example .dev.vars
# Add your GEMINI_API_KEY inside worker/.dev.vars
npx wrangler dev
```

The Worker runs locally at `http://localhost:8787`.
Set `VITE_AI_WORKER_URL=http://localhost:8787` in `.env` (or paste it into the **Settings** page in the UI) and click **Test Worker Health**.

## Cloudflare Worker Deployment

```bash
cd worker
npx wrangler secret put GEMINI_API_KEY
# Optional:
npx wrangler secret put USDA_API_KEY
npx wrangler deploy
```

Update `ALLOWED_ORIGINS` in `worker/wrangler.toml` with your GitHub Pages origin (e.g., `https://<username>.github.io`).

## GitHub Pages Deployment

The workflow in `.github/workflows/deploy.yml` builds and deploys automatically on every push to `main`:

1. Enable **Settings → Pages → Source: GitHub Actions** in your repository.
2. (Optional) Add repository variable `VITE_AI_WORKER_URL` under **Settings → Secrets and variables → Actions → Variables** pointing to your deployed Cloudflare Worker URL.
3. Push to `main`.

## Testing

```bash
npm test
npm run build
```
