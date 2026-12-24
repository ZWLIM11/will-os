# WILL OS

A personal workspace for daily tasks, finances, notes, reports and photography. The Sanctuary is private. Me-Myself is the separately published portfolio.

[Install on iPhone](https://will-os.limziwei2004.workers.dev/install) · [Open WILL OS](https://will-os.limziwei2004.workers.dev/) · [Sign in to The Sanctuary](https://will-os.limziwei2004.workers.dev/app) · [Visit Me-Myself](https://me-myself.limziwei2004.workers.dev/) · [Documentation](docs/README.md)

On iPhone, open the install link in Safari. Tap Share → Add to Home Screen, enable Open as Web App if shown, then tap Add. Open WILL OS from the icon and sign in when prompted. It needs internet access. Safari, the installed app and your laptop can have separate local data. Keep an encrypted backup before switching. Installation does not transfer records.

## Start here

| I want to… | Where to go |
| --- | --- |
| Plan my day | Open **Overview**. Choose Task, Expense, Note or Journal. Press Ctrl or ⌘ + K to search. |
| Move to another device | Open **Settings → Recovery center**. [Check what your backup covers](docs/RECOVERY.md) before moving records. |
| Manage my photos | Use **Archive → Gallery Manager**. [Prepare private drafts and review publication](docs/GALLERY.md). |
| Run Codex on Windows | Open [Command Center](https://will-os.limziwei2004.workers.dev/app/lab/codex) with WILL OS Codex in the tray. See [pairing, startup and the manual launcher](docs/CODEX_INTEGRATION.md). |
| Set up owner access | Follow the [Sanctuary guide](docs/SANCTUARY.md). Keep activation material and passwords private. |

**Device sync is optional.** In the hosted Sanctuary, open Settings → Device sync. Generate and save a sync code on the first device. Connect it, then enter the same code in Settings on the other device. Sync transfers encrypted workspace records while signed in with the app open. Local records remain readable in the browser profile. Keep an encrypted export on another device. See [Device sync](docs/DEVICE_SYNC.md) for coverage, conflict handling and limits.

## V3.4 development

Start with **Lost a device?** on Today. Check sessions and local records, then preview your encrypted copy. File-only records start unchecked in a merge. Quick capture refocuses after each save. Journal shows when a copy was saved. The Gallery and Command Center explain how to check a missing reply.

Read [the V3.4 recovery decision and test worksheet](docs/V34_RECOVERY.md). Protected drafts remain a disposable experiment. Existing records and saved reports are still unencrypted in this browser.

### V3.3 background

The Sanctuary branch updates Overview, quick capture, editing, transfers and retry decisions. The [offline recovery exercise](docs/V33_RECOVERY.md) uses disposable synthetic files. Live migration remains on hold. See the [review checklist](docs/V33_REVIEW.md), [Sanctuary plan](docs/plans/WILL_OS_V3_3_SANCTUARY.md), [progress](PROGRESS.md) and [release notes](CHANGELOG.md) for scope and evidence. A branch preview can differ from production.

## Run locally

Use Node.js 24.21 or later in the 24.x line and the committed npm lockfile. In a fresh checkout run the following commands.

```sh
npm ci
npm run dev
```

Open the [local workspace](http://127.0.0.1:4173/app) or [public preview](http://127.0.0.1:4172/). The demo is unauthenticated. Use synthetic data and keep it on loopback. For password-protected local access, use `npm run sanctuary`. [Other launch options and portable setup](docs/OPERATIONS.md).

| Check | Command |
| --- | --- |
| Lint, types, unit tests, security checks, builds and browser tests | `npm run verify` |
| Both Cloudflare configurations after building | `npm run check:cloudflare` (dry runs) |
| Independent laptop-loss exercise | `npm run rehearsal:v34` |
| Compare repeated entry with V3.3 in local Chrome (requires Git history) | `npm run compare:capture` |
| Earlier synthetic recovery exercise | `npm run rehearsal:v32` |

## Repository guide

| Path | Contents |
| --- | --- |
| [src](src/) | React workspace, navigation, modules and browser storage |
| [design](design/) | Shared visual tokens and themes |
| [server](server/) | Hosted access, gallery and companion services |
| [windows](windows/) | Windows companion setup |
| [scripts](scripts/) and [tests](tests/) | Build tooling, checks and disposable fixtures |
| [docs](docs/README.md) | Product plans, operating guides and decisions |

Read [AGENTS.md](AGENTS.md) and [PROGRESS.md](PROGRESS.md) before resuming work. Pushing to `main` can deploy automatically. Obtain release approval first. Publish only the configured public assets through the Worker. Never expose the repository root, private build or entire `dist` directory.
