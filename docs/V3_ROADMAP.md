# V3 Continuity

The previous checklist of 33/39 is unrelated to V3. The V3 plan and review brief are in the repository root. This is a local development track. Production and owner acceptance are separate.

1. **A · Recovery** — verify v1, authenticated coverage, no-write preview, selective merge, guarded replacement, reference checks and rollback. Gate on isolated recovery and access tests.
2. **B · Daily workspace** — connect tasks, learning, journals and reports after A. Gate on privacy, dates, idempotency and usability.
3. **C · Publishing and Codex** — staged photo review and companion diagnostics after B. Preserve per-item publication and per-turn owner approval.
4. **Later** — defer sync, MFA, origin migration, encryption migration and OAuth until decisions and reviews. No changes to hosting, accounts or charges.

A passed locally. See docs/RECOVERY.md and PROGRESS.md. No deployed change.

B passed locally. Overview already offered two actions outside typing for task and note capture. Reused and tested them with keyboard and touch emulation. Review today now links directly to Journal and removes retyping selected activity titles. No claim of fewer capture clicks. No data migration.

See the [V3 task register](ROADMAP_V3.md) for checkpoints, evidence and remaining owner acceptance. The C follow-up measured both Task and Note initially focusing Close on 360 px touch emulation. Moving initial focus to Title removes one targeting tap. Count activation and save, excluding text entry, navigation to Overview and optional fields. This is two actions for a title-only capture. The earlier measurement used automated fill, which selected the input implicitly. The updated test asserts initial focus and inserts text without selecting it.
