# AGENTS.md — Zentra Studio (`azlanraja3171/azlan-creator-os-pro`)

Instructions for autonomous cloud coding agents (Google Jules, GitHub Copilot Coding Agent, and compatible tools).

## Repository Summary
- **Product:** Zentra Studio (`com.zentrastudio.app`) — React 18 + Vite 5 + Tailwind CSS 3 web app wrapped with Capacitor 8 (Android) and Electron 33 (Windows), plus Cloudflare Worker (`backend-worker/`).
- **Runtime:** Node.js 22 and Java 21 (Temurin) for Android Gradle builds.

## Required Working Style
1. Do all code edits, dependency installs, and build verifications inside the cloud VM. Do not ask the repository owner to run local terminal commands (work PC restriction).
2. Keep explanations short, plain English, and direct. Put any blocker or risk on line 1.
3. Work on a new branch and open a Pull Request targeting `main`. Never force-push or push directly to `main`.
4. Never commit secrets, API keys, or Android keystores.

## Commands to Verify Changes
```bash
npm install
npm run build
```
If modifying Capacitor or Android files, also verify:
```bash
npx cap sync android
```

## Key Paths
- `src/` — React application source
- `electron/` — Windows desktop shell
- `backend-worker/` — Cloudflare Worker edge gateway (`wrangler.toml`, `src/`)
- `capacitor.config.ts` — Android/iOS Capacitor 8 config
- `.github/workflows/deploy-and-build.yml` — GitHub Pages, Android APK, and Windows EXE pipeline
