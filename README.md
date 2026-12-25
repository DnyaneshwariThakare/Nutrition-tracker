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

## Using as an Android App (PWA & Native Capacitor APK)

NutriSattva supports both instant Android Chrome WebAPK installation and a native Android `.apk` built with Capacitor (`android/`):

1. **Automated Direct `.apk` Download (No GitHub Login Required)**:
   - Every push to `main` or `android-app` triggers `.github/workflows/deploy.yml`, which builds `NutriSattva.apk` from the native `android/` Capacitor project and publishes it directly at `downloads/NutriSattva.apk` on GitHub Pages.
   - Any user can click **Download Android (.apk)** in the sidebar or **Settings → Android Mobile App & Offline Support** to download the latest APK directly.
2. **Direct Android Install (Chrome WebAPK)**:
   - Open the deployed GitHub Pages URL in **Google Chrome on Android** and tap **Install App** (or **Chrome Menu `⋮` → Install app**).
3. **Local Windows APK Build (JDK 21 + Android SDK, without Android Studio)**:
   ```powershell
   # 1. Build web assets with relative paths and sync into android/
   $env:VITE_BASE_PATH = "./"
   npm run build
   npx cap sync android

   # 2. Build the APK using Gradle Wrapper and Android SDK Platform 36
   $env:ANDROID_HOME = "C:\Android\Sdk"
   cd android
   .\gradlew.bat assembleDebug
   ```
   The generated APK is written to `android\app\build\outputs\apk\debug\app-debug.apk`.

## Testing

```bash
npm test
npm run build
```
