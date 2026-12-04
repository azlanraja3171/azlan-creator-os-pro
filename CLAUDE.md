# CLAUDE.md — Zentra Studio (`azlanraja3171/azlan-creator-os-pro`)

## Project Overview
- **App:** Zentra Studio v2.0.0 (`com.zentrastudio.app`) — cross-platform creator studio, CapCut-style NLE editor, TikTok preview, and TikFinity live automation.
- **Stack:** React 18, Vite 5, Tailwind CSS 3, Capacitor 8 (Android), Electron 33 (Windows), and a Cloudflare Worker in `backend-worker/`.
- **Key Files:** `package.json`, `capacitor.config.ts`, `vite.config.js`, `src/`, `electron/`, `backend-worker/`, `.github/workflows/deploy-and-build.yml`, `codemagic.yaml`.

## Owner Operating Constraints (Read First)
- **Zero local PC setup:** The owner works from a restricted work PC and cannot install software, clone repos locally, or run terminal commands. Complete all edits, builds, checks, and Pull Requests entirely inside the cloud VM and GitHub.
- **Autonomous execution:** The owner is vulnerable and experiences brain fog. Never hand back multi-step DIY guides. Execute every technical step yourself and involve the owner only for human-only clicks (such as clicking **Merge pull request** or adding a GitHub Secret), explained in one plain-English line.
- **Direct honesty:** State blockers, build failures, or security risks first with zero sugar-coating.

## Build & Verification Commands
- Install dependencies: `npm install`
- Production web build (run before every PR): `npm run build`
- Sync Capacitor Android project: `npx cap sync android`
- Windows Electron package: `npm run electron:build`

## CI / Workflow Notes
- `.github/workflows/deploy-and-build.yml` uses **Node 22** and **Java 21 (Temurin)** to build Web (GitHub Pages), Android Debug APK (`./gradlew assembleDebug`), and Windows EXE.
- Note: `deploy-and-build.yml` currently triggers on `push` to `main` and `workflow_dispatch` (not `pull_request`), so always verify `npm run build` cleanly in the cloud sandbox before opening a PR.

## Git & Safety Rules
- Always create a descriptive feature branch and open a Pull Request into `main`; never push directly to `main`.
- Never commit API keys, signing keystores, tokens, or personal credentials.
- Report exact checks run and pass/fail status in the PR description.
