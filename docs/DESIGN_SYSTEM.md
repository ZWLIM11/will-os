# W I L L .
Obsidian default, ivory light, system option. CSS semantic variables for paper, ink, surface, muted labels, focus and lines. Editorial Georgia titles, system sans UI, tabular figures and small tracked labels. 4px spacing scale. Native controls, labeled Lucide icons, keyboard focus, dialog Escape and reduced motion. At narrow widths collapse the rail into a drawer and stack cards. Errors and status use words. No remote fonts.

The public pages use the same semantic variables, Georgia display type and Lucide icons. The landscape and illustrated cards render at build time. Use no browser scripts on public pages. Keep the moon clear of the heading at narrow widths and retain the owner link at every breakpoint.

V2 adds Silver and Obsidian and Ivory aliases while retaining legacy Dark and Light preferences. Preserve heading hierarchy, high contrast focus, keyboard-accessible widgets, Escape and visible touch actions. Code logs use bounded monospace panels. Never use colour alone for status.

## WILL ecosystem · contract 1.0.0

WILL OS owns the design. Me-Myself is the independently deployed public identity app. Use the tracked Georgia wordmark WILL., grid app switcher, split-circle Appearance button and “My World. Redefined.” The lake and portrait stay cinematic in all modes. Native popovers support Escape.

| Source | Contract |
| --- | --- |
| design/v1.css | Semantic colours, type, 4px grid, control and card shapes, forms, dialog elevation, icon stroke, navigation, focus and motion. Compact at 700px, tablet at 960px. Media queries use literals because custom properties cannot express a query threshold. |
| design/v1.mjs | Palettes, legacy aliases, public origins, destination labels and static path rules. No browser framework or storage dependency. |
| src/style.css and src/hub.css | Private and public consumers. Keep illustration colours local. |
| src/identity.ts, src/public.tsx and scripts/public.mjs | Public registry, switchers and static page generation. No client script on these pages. |
| src/Workspace.tsx | Outbound identity links pass the canonical theme. |
| tests/connected.spec.ts | Themed navigation, keyboard access, responsive fit, accessibility and isolation. |

The five canonical public routes default to Obsidian. Selecting a theme opens its static URL, for example /ivory-gallery or /system. It survives reload, bookmarks and internal navigation. A fresh visit to / opens the default. Me-Myself accepts only Obsidian, Ivory, Silver and System through the will-theme parameter. It removes the parameter, keeps the hash and saves the preference locally. Unqualified links respect existing portfolio preferences. The wordmark returns to the themed platform URL. A public choice cannot change Sanctuary settings. No shared cookies, tokens, frames, data messages or cross-site storage.

Run `node scripts/design-sync.mjs <me_myself-directory> --write` from WILL OS after updating a v1 file. Rerun without --write to detect drift. Commit both snapshots. Introduce a new major alongside v1 for breaking changes. Both builds must work without fetching code from a sibling deployment.

Preview Workers serve compressed static snapshots of dist/public and Me-Myself dist with public peer destinations remapped and the protected owner link pointing to production. They support GET and HEAD, deny unknown paths and instruct robots not to index. They are independent of production build hooks. Exclude dist/connected, owner code, demo assets, bindings and activation data. Recheck file hashes after a refresh.

## V3.0 local branch

Retain existing palettes, routes and native controls. Capture starts on the title. Use named selection controls, textual status and visible ordering buttons. Preview publication separately from private upload. Explicitly identify offline, unknown and incomplete turns. Preserve contrast, keyboard navigation and reduced motion.
