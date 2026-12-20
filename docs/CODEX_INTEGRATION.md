# Codex Command Center · V2

## Open the integrated workspace

On your Windows PC, open [the private Command Center](https://will-os.limziwei2004.workers.dev/app/lab/codex) or double-click the WILL OS Codex tray icon. Use your WILL OS password on the hosted site. Keep the official desktop Codex signed in with ChatGPT. The web page never asks for a ChatGPT password or API key. A browser may request [local network access](https://developer.chrome.com/blog/local-network-access) for the WILL OS site. The connection is to this PC only. A phone, a different PC or a browser that disallows local access cannot use that installation.

1. Run Codex opens directly. Check for **Ready for review**. This means the companion answered. Account and allowance are checked when a turn is approved. The official desktop app and cloud history are separate.
2. Choose a project and type a request or reuse a saved task. Attach up to four UTF-8 source files, 24 KB total. Edit copies and inspect the changes in the page. Only selected text is available to Codex. Project and branch names do not grant repository access.
3. Use **Review request** or Ctrl+Enter. Read the complete text and remove confidential data before **Approve & run once**. This sends the prompt, project and branch labels, selected filenames and edited text to Codex on this PC for OpenAI processing. Prior turns in that chat also provide context. The site asks for fresh owner verification five minutes after a password check. No task runs on startup.
4. Use the conversation list to revisit earlier turns. Copy the reply or export the conversation manually. Exported Markdown is plaintext. Replies and proposed diffs are untrusted text. No shell, changes to original files, commits or deploys are permitted. Stop requests interruption. Only a provider acknowledgement confirms it. Check status before retrying any uncertain result.
5. End conversation clears the in-memory thread. A new chat starts empty. Closing the tab may leave a running task for up to 30 seconds without status checks. Quit the tray companion to disconnect immediately. Sign-out blocks fresh grants and the browser drops its in-memory connection. No task or transcript is automatically saved to the hosted site.

### Windows startup and updates

The per-user app runs as the signed-in Windows user, without a terminal. The tray menu can open WILL OS, restart the local companion or quit. If you quit, open **WILL OS Codex** from Start. To stop future automatic starts, disable the entry in Windows Startup Apps or remove only its shortcut in your [Startup folder](https://support.microsoft.com/en-us/windows/configure-startup-applications-in-windows-115a420a-0bff-4a6f-90e0-1934c844e473). Shut down the tray app before updating or uninstalling.

For a fresh trusted checkout, install Node 24 in Program Files, PowerShell 7 and the Windows .NET Framework 4.8 build tools. Run npm ci and npm run install:companion. The installer packages the helper and compiles the tray app locally. It writes a versioned copy under %LOCALAPPDATA%/WILL OS/Codex and Start menu and Startup shortcuts for your account. It verifies hashes and tests the Startup shortcut. Other accounts and login settings are unchanged. The installed bundle is independent of this checkout. Reinstall after changes to the companion. Old version directories are retained for manual rollback. The supported Windows package is OpenAI.Codex with CLI 0.177.4. Recheck versions before upgrading.

### Manual fallback

The older npm run codex:local mode at http://codex.localhost:4178/login requires a visible private terminal and a per-launch pairing code. Never share it. This mode has separate browser storage and authentication. It can run independently if the in-page connection is blocked. Only the Windows tray integration starts at sign-in.

### Cost and runtime controls

The companion uses [Codex-managed ChatGPT authentication](https://learn.chatgpt.com/docs/app-server) over stdio. It does not register an OAuth client, copy credentials or ask for an API key. Per-run checks require ChatGPT mode, the OpenAI provider, disabled connectors, read-only sandbox and a reported available Codex usage window. It stops on unavailable or exhausted limits. It never buys more usage, spends a reset credit or selects API-key fallback. A usage snapshot cannot reserve an allowance. Check [your plan and any account-level extra usage settings](https://learn.chatgpt.com/docs/pricing) before approving a turn.

The installed helper binds only 127.0.0.1 port 4179. It accepts one fixed POST path from the exact WILL OS origin. The browser obtains an authenticated grant committed to an operation and its payload with a random channel. The local process redeems this single-use grant over HTTPS at the fixed Worker. The Worker handles the purpose, commitment and temporary ticket, never the raw chat, attachment or reply. Polling uses an in-memory lease of at most 20 seconds. Every state-changing operation needs its own grant. Trust the local OS, browser, installed helper, Codex configuration and the hosted private client. Never run on a shared or untrusted computer.

One active conversation per companion, eight turns per thread, 100 attempted starts per launch, 8,000 prompt characters and 48,000 response characters per turn. Restart from the tray to clear local state. The latest response and previous turns are in memory. Polls deliver redacted complete lines. A turn stops locally after 120 seconds or 30 seconds without a status check. Local history expires ten minutes after the last update or on termination. No automatic resubmission, durable provider thread, unattended execution or repository mutation. The official client and provider have their own data policies.

### Test evidence · 14 December 2026

Offline tests cover status, cancellation, disconnects, session expiry, mock follow-up, source validation, authorization, no paid fallback, project scope and redaction. Two real, approved synthetic requests returned the expected arithmetic result and a correct JavaScript fix in Chrome. They were separate conversations. See PROGRESS.md for the stale status check fixed between them. Real follow-up and provider cancellation still need separate owner-approved validation. The real browser check script is outside CI and is never a routine verification step.

## Local manual mode

Open Developer Lab → Codex Command Center at `/app/lab/codex`. A signed-in owner can use the hosted private build. The local demo uses synthetic content only. The project selector starts with the verified WILL OS repository and the Me-Myself deployment. Use Projects to create a local profile, edit metadata or archive it. No filesystem path is accepted in the browser. The Me-Myself repository is intentionally unspecified.

Create a task, select a state and enter requested work separately from actual changes, test evidence and blockers. All status changes are manual. Save reusable templates or copy a reviewed prompt into [Codex](https://chatgpt.com/codex/). The launcher opens an external interface. It never launches a coding task. Progress accepts the five named documents in §11.4 with explicit source and branch. Remove sensitive information before import. Release records hold manually supplied evidence only. A GitHub link opens only on click. No GitHub API access was requested.

Data stays in local IndexedDB and can be included in encrypted exports. Search and Companion never include coding data. Masking suppresses task detail previews. Edit views, imported documents and prompts remain visible when opened. Do not put keys, customer data or confidential material here. Redaction is best effort. The audit toggle defaults off and stores only event categories and timestamps for future saves. Delete events individually or clear local records after an encrypted backup. Archive profiles with history. Remove linked records before deleting a project profile. The optional offline demo must first cache its application code. Hosted private access needs a network connection even for local records.

## Earlier Level B terminal proof · 13 December 2026

The original isolated test was separate from WILL OS. One owner-authorized smoke test on Windows used Codex CLI 0.177.4 with the existing ChatGPT sign-in. The preliminary checks refused configured connectors without submitting tasks. The final process checked thread-level connector status and confirmed no enabled connectors. One ephemeral arithmetic fixture yielded four streamed text deltas, the expected answer, successful completion and an unchanged fixture. No personal repository, credential export, paid API key or service deployment. The real test authorization has been consumed. Do not run again without new approval.

For a separately approved repeat, verify `codex --version` and `codex login status` on the trusted computer. Check subscription eligibility and included usage in the official client. Review the installed schema with `codex app-server generate-json-schema --out <temporary-directory>`. Then run `node scripts/codex-probe.mjs --approve-synthetic-only`. It accepts no repository arguments. It creates a new system temporary Git repository with a fixed synthetic fixture. The process inherits only listed OS environment fields. The child uses stdio, disables shell tools, apps, hooks, memories, plugins and web search, and excludes API key variables. On finding connector registrations it restarts with process-only exclusions before any turn. It checks account type, provider, directory, read-only sandbox, disabled tool network, and thread-level connector inventory before sending only the fixture task. No inbound ports or stored thread identifiers. The service connection to OpenAI itself needs internet access. Model usage is subject to the owner's plan. The app never attempts a paid fallback.

Ctrl+C or the 90-second timeout requests interruption where a turn ID is known. The process then closes its pipes and stops the child. A disconnect or cancellation request alone is no proof of completion or interruption. Check status separately before repeating work. No automatic retries after submission. The ephemeral test does not retain a resumable thread. A WILL OS logout locks the web interface independently of Codex login or a separate terminal process.

## Trust and remaining gates

Treat repository files, issue text, Markdown, prompts and tool output as untrusted input. Keep trusted policy outside that content. The probe refuses all tool requests and reports only limited status and counts. Unit tests simulate approval denial, disallowed paths, sandbox mismatch and interrupted or failed outcomes. No production credential linking, real approvals, interrupt/resume exercise, writable tool, remote execution, scheduled agent, GitHub write, commit or deploy action is enabled. No credentials belong in IndexedDB or a Worker-served client.

Before direct repository access, obtain separate permission for a named repository, scope, data and usage limit. Implement canonical allowlisted worktrees, scoped credentials, per-action approvals, actual diffs and verified rollback. Never assume a web cookie extends a provider session. If a sign-in or version check fails, stop and use the official client to fix it. Keep the rest of WILL OS usable. Hosted Level C requires separate authorization, infrastructure and billing review.

## Official references

The [app-server protocol](https://developers.openai.com/codex/app-server) covers initialization, threads, turns and notifications. [Codex authentication](https://developers.openai.com/codex/auth) describes sign-in choices. Custom [Sign in with ChatGPT integration](https://developers.openai.com/siwc/token-sharing-open-source/codex-app-server) depends on [preview eligibility and limits](https://developers.openai.com/siwc/token-sharing-open-source/preview-limitations). No custom registration was assumed. The separate [Managed Agents API](https://developers.openai.com/api/docs/guides/agents-api/overview) is outside the authorized budget.

## V3.0 local branch

The PC adapter advertises protocol 1 on the existing endpoint. Older replies without a version remain labelled legacy. An explicit version mismatch stops the client. Connection and usage separates the WILL OS session, browser permission where exposed, bridge response and current turn. An approved turn uses the existing account and [app-server rate-limit check](https://developers.openai.com/codex/app-server/). Only reported percentages flow into the in-memory job. These are pre-turn windows, not live balances or a guarantee of available usage. No extra provider probe runs on panel load.

Review shows the actual JSON text of this turn and its UTF-8 length. Prior context remains in the provider thread on follow-up. The source limit applies to file bytes. Recheck excerpts and branch before each approval. Draft checkpoint provides a prompt only. Attach safe excerpts yourself. Preview does not authorize running, applying changes or exporting. Treat incomplete output as partial and check status before considering any new submission. Confirmed transcript downloads are plaintext. Keep them out of the repository.

The tests use simulated accounts, permissions and responses. Live acceptance and Windows package changes require separate permission. See [acceptance instructions](V3_ACCEPTANCE.md).

## Planning and retry guidance · V3.3 local branch

On recognized handheld devices, Run Codex opens a tab-only prompt editor. Save here explicitly creates an unencrypted Draft task on that device. Plan only on this device is also available if detection is wrong. Copying is manual and the phone editor does not request a companion grant. Device detection is a convenience. It does not enforce access. Desktop mode on a phone can be misidentified.

Changing projects, leaving the editor, switching modes or changing Command Center tabs asks before dropping an unsaved plan. Cancel to keep writing. Copy prompt leaves the editor unsaved. Save here commits a local Task under the selected project. If a write fails, your text stays in the editor. A tab killed by the operating system can still lose work.

Changing planning mode affects this view and future visits when the preference can be saved. Other open tabs keep their mode. A failed preference write shows a warning. Check the toggle on your next visit. Neither the prompt nor attachments are added to a new history.

If an approved submission loses its reply, use Check last turn. It only requests status. The prompt and source attachments stay read-only while the result is uncertain. This also blocks the review shortcut and starter buttons. A matching request ID confirms receipt. An absent ID cannot prove a request never ran. The workspace retains only the pending operation ID across in-app navigation until lock or reload. If a status check cannot find it, pause and inspect the conversation. Prepare a separate turn requires acknowledging possible duplication, reviewing the request and approving the new turn. No background resubmission or API fallback. A blocked browser permission, unavailable Windows companion, ChatGPT sign-in request and reported usage limit have different guidance.


## An interrupted turn in V3.4

Check last turn reads status only. If the tab was closed, open **Missing a turn after reload? → Review recent activity** on the paired computer. The companion may only know about its current conversation. Without the original ID the result can remain unknown. A separate approved turn could use allowance again. See [recovery and retry decisions](V34_RECOVERY.md).
