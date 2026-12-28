# WILL OS on iPhone

For everyday use open [Install WILL OS](https://will-os.limziwei2004.workers.dev/install) in Safari. Choose **one** method. Both open the same protected web app and need internet. No laptop or cable is required after setup. Keep your current icon and make an encrypted backup before switching. Local Archive records may belong to the original browser or installed app.

## Safari

Tap **Share → Add to Home Screen**. Enable **Open as Web App** if shown and tap **Add**. This avoids installing a profile.

## Optional shortcut download

Expand **Download the iPhone shortcut** in Safari. The file is an unsigned configuration profile with exactly one removable Web Clip pointing to https://will-os.limziwei2004.workers.dev/app. It contains a public icon and no owner data, certificates, device management or account configuration.

1. Allow the profile download. Within eight minutes open Settings and select **Profile Downloaded**.
2. Inspect the contents. Cancel if the destination or payload differs or iOS prevents installation. Keep device protections enabled and use the Safari method instead.
3. Choose **Install** and follow the iPhone prompts. Tap the WILL OS icon and sign in on the official site.
4. To uninstall the profile, first back up local records. In Settings open **General → VPN & Device Management → WILL OS → Remove Profile**.

Apple documents [Home Screen apps](https://support.apple.com/guide/iphone/iphea86e5236/ios), [profile installation](https://support.apple.com/en-us/102400) and the [Web Clip payload](https://developer.apple.com/documentation/devicemanagement/webclip).

## Release checks

Build with `npm run build`. The generator in scripts/iphone.mjs uses the public 180 px icon. The public asset /assets/WILL-OS.mobileconfig must return application/x-apple-aspen-config over HTTPS. The install page must remain script-free. Run tests/iphone.spec.ts and tests/connected.spec.ts. After release compare the downloaded bytes to the build output without signing in.

On a real phone verify portrait and landscape launch, protected sign-in, safe areas and the [copy workflow](GALLERY.md) using a non-sensitive sample. Avoid publishing a test photo. Confirm that the original survives returning to the list. An iOS provisioning profile, signed IPA, TestFlight and App Store distribution are outside this web release.
