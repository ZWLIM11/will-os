# Me-Myself photography

## Edit a copy on iPhone

Open **Archive** or **Gallery Manager** and choose **Edit in Creative Studio**. In full screen you can swipe to a photo and tap the pencil. Pinch and drag, or use the zoom and position controls. Choose **Export image → Save private copy**. To cancel, close the export sheet and use **Back**. Confirm discard if prompted.

- **Private Archive** creates a new photo on this device with the original date and tags. The 4 MB limit still applies. Choose JPEG or reduce the width if needed. No Gallery upload occurs.
- **Gallery Manager** asks you to confirm **Save private draft**. This uploads a new resized JPEG and thumbnail with the gallery details, even when the source is published. Return to Gallery and check the alt text before separately publishing. The original and public feed remain unchanged.
- **Photos on iPhone** is a separate destination. Tap **Share image → Save Image** if offered. Confirm in Photos. After a save conflict, keep a download of your edit before reloading. A lost response is checked against the operation receipt. If the outcome is unclear, inspect the catalogue before trying again.

Sign in to [Gallery Manager](https://will-os.limziwei2004.workers.dev/app/archive/gallery) or select Archive → Manage Me-Myself gallery. Choose a file or a Private Archive photo. Check the preview for people, text and locations. Enter a title, category and useful alt text. The optional caption is public too. Save draft uploads a private copy to Cloudflare. To publish a draft, choose Edit and then Publish photo. Confirm the public audience.

Visit [Photography](https://me-myself.limziwei2004.workers.dev/#photography) or reload it to see changes. Category determines the album. Move photos earlier or later to choose the first public photo. Edit replaces a photo or changes its details. Unpublish returns a photo to drafts. Delete removes the gallery copy from active storage. These actions cannot recall downloads or already open pages.

## Data boundary

- The signed-in combined Worker uses the GALLERY binding, a SQLite PhotoLibrary Durable Object named portfolio, added in gallery-v1. Preserve owner-v1. Local demos and standalone builds can only preview. The original file, name and archive tags stay in the browser. Local backups exclude the hosted gallery. Keep original copies.
- Limit of 100 photos including drafts. Choose one JPEG, PNG or WebP at a time, up to 20 MB and 60 megapixels. The browser draws pixels on white, removes application metadata, and prepares a JPEG at up to 2400 px and 1.5 MB plus a thumbnail at up to 400 px and 90 KB. Transparency becomes white. The Worker checks JPEG markers, dimensions, size and allowed fields before storage.
- GET and POST /api/gallery/owner require the owner session. Writes also require same-origin intent and a matching revision. Publishing and deletion require verification within five minutes. A stale tab must reload. Public GET /api/gallery/public returns only published metadata. Image and thumbnail requests check publication on every read. Replacement rotates the ID. No-store responses and scoped CORS keep gallery reads separate from authenticated responses.
- For a new hostname update the portfolio origin in server/gallery.mjs and the public feed URL in Me-Myself dist/gallery-feed.js alongside the theme contract. No additional API keys or subscription required for this implementation. Monitor Worker and storage usage before increasing limits.

## Validation

Run npm run verify and npm run check:cloudflare. tests/gallery.ts runs inside the disposable connected Worker suite with synthetic credentials. Run Me-Myself scripts/test-ecosystem.mjs against the installed Playwright via WILL_TEST_ROOT. Deploy WILL OS first and check the public feed and signed-out 401 responses. Then deploy Me-Myself and verify the real browser fetch. Never seed the live gallery with fixtures.

## V3.0 local branch

Open **Prepare a batch or publish drafts**. Choose up to ten files or local archive entries. Processing is sequential. Check every preview, title, alt text and caption. Shared categories apply only to selected items. Use Up and Down to order the queue. Stop takes effect after the in-flight photo. The queue lives in memory. Clearing it does not remove hosted copies.

**Upload private drafts** confirms the transfer to Cloudflare. If the result is unclear, choose **Check catalogue** before retrying. See [gallery recovery and receipt limits](RECOVERY.md). Check that other tabs have not edited the gallery. A changed revision prevents an old approval from publishing a new selection.

Select drafts, open **Review publication**, inspect each full image and confirm the public audience separately. Publishing the reviewed set is atomic. Check the public feed after publication. This path does not change existing single-photo controls. Backups contain processed images only.


## Interrupted uploads in V3.4

After an uncertain upload, open one private preview at a time and check the current catalogue. If you already closed the tab, open **Prepare a batch or publish drafts → Lost an upload after closing this tab?** and refresh hosted photos. Compare the catalogue before uploading again. A missing receipt alone cannot confirm the outcome. See [recovery and retry decisions](V34_RECOVERY.md).
