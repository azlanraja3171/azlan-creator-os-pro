# Cloud IDE & AI Developer Hub — Zentra Studio (Zero Work PC Files)

Everything below runs 100% in your browser or cloud VMs. Nothing is installed or stored on your work PC.

## 1-Click Cloud Launchers

| Tool | What It Replaces | Cost | Open in Browser |
|---|---|---|---|
| **GitHub Codespaces (VS Code + Android SDK + Cline)** | Firebase Studio + Local VS Code + Android Build Tools | Free (120 core-hours/mo, 15 GB storage) | [Launch Codespace](https://codespaces.new/azlanraja3171/azlan-creator-os-pro) |
| **Claude Code on the Web** | Autonomous multi-file AI developer in cloud VM | Included in Claude Pro (£0 extra) | [Open Claude Code](https://claude.ai/code) |
| **Google Jules** | Autonomous Google Cloud AI developer (100 tasks/day) | Included in Google AI Pro (£0 extra) | [Open Google Jules](https://jules.google) |
| **Google Cloud Shell Editor** | Backup browser VS Code IDE (50 hrs/week, 5 GB home) | Free | [Open Cloud Shell Editor](https://ide.cloud.google.com) |
| **Google AI Studio** | Official Firebase Studio replacement for prompt-built web UI | Free tier | [Open Google AI Studio](https://aistudio.google.com) |

## Hands-Free `@claude` GitHub Developer
Once the Claude GitHub App is connected and `CLAUDE_CODE_OAUTH_TOKEN` is saved in **Settings → Secrets and variables → Actions**, open any GitHub Issue or Pull Request in this repository and write:

```text
@claude fix the bug in [screen/feature] and verify npm run build passes.
```

Only the repository owner (`azlanraja3171`) can trigger this workflow, so outsiders cannot use your quota on this public repository.

## Automated Weekly Updates
`.github/dependabot.yml` checks `npm` and `github-actions` every Monday at 06:00 UK time and opens grouped Pull Requests automatically.
