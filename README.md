# ContactAware AI — P8.5–P8.7 Research Presentation Edition

Next.js 16, React 19, TypeScript, Tailwind 4, shadcn-style local cards, Recharts and CloudHike S3. No authentication. Offline replay only; scores are not calibrated probabilities. Not a robotic safety system.

## Upgrade on Windows
1. Extract this ZIP into a new folder; keep P8.3 as backup.
2. Copy your existing `research-data/data` and `research-data/assets` into this project's `research-data/`. Alternatively extract your Colab web export and copy the contents of its `public/` folder there. Do not put them in Next.js public/. No research export is bundled.
3. Copy your existing `.env.local` privately. Only the five S3 variables in `.env.example` are needed. Never commit credentials.
4. Use Node 22 LTS (22.13+). Run `npm install`, `npm run dev`, open http://localhost:3000. If you have a working P8.3 lockfile, copy it before npm install to preserve resolved dependencies where possible.
5. Test both themes, mobile navigation, episode 8 M6 demo buttons, episode 9, training episode video-only, model selection, refresh URL, charts, report. Run `npm run typecheck` and `npm run build` then `npm run start`.

## Deployment
Public access is intentional: the video signing and data APIs are anonymous. A private S3 bucket does not prevent visitors from retrieving signed videos. Confirm dataset redistribution permission and team consent before publication; add rate limiting at hosting layer to control bandwidth. Research data is ignored by Git by default. After approval, explicitly include only approved assets in deployment (e.g. force-add reviewed paths to a private repo); configure the five S3 environment variables in Vercel. Never commit .env.local. Use Node 22.x on Vercel. No authentication proxy included.

## Data and limitations
Uses original JSON filenames and API routes. The risk chart inserts null samples at missing prediction frames to avoid bridging gaps. Timeline markers are recorded intervention onsets, not forecasts. Alignment is approximate; full-episode charts are retrospective. M2 is best test AUROC/F1; M6 is proposed model. M6 improves 1s future MSE but not shorter horizons. Report is optional: place approved PDF at research-data/assets/report.pdf. The supplied source has been syntax checked, not dependency-installed or production-built in this environment. Verify with your actual export.

## Presentation edition
Risk series now uses original prediction samples with explicit gaps and visible sample dots. Verify the actual exported keys and timestamps locally. Presentation mode hides desktop sidebar; exit using the header button. The PDF is not bundled. Model confusion matrix uses the Model, TN, FP, FN, TP fields from the test results. This upgrade has not been production-built here.
