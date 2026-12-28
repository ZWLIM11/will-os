export function withAppMetadata(html) {
  if (!html.includes("</head>") || html.includes('rel="manifest"'))
    throw Error("Expected a single app install target");
  return html.replace(
    "</head>",
    `
    <link rel="manifest" href="/assets/will-os.webmanifest">
    <link rel="apple-touch-icon" sizes="180x180" href="/assets/will-180.png">
    <meta name="apple-mobile-web-app-title" content="WILL OS">
    <meta name="mobile-web-app-capable" content="yes">
    <meta name="apple-mobile-web-app-capable" content="yes">
  </head>`,
  );
}

// One removable shortcut. Keep all values static so no device ID, login
// token, redirect parameter or request header can enter this public file.
export function iphoneShortcut(icon) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>PayloadType</key><string>Configuration</string>
  <key>PayloadVersion</key><integer>1</integer>
  <key>PayloadUUID</key><string>71555823-345A-4584-99C4-271EF684D393</string>
  <key>PayloadIdentifier</key><string>dev.workers.limziwei2004.will-os.shortcut</string>
  <key>PayloadDisplayName</key><string>WILL OS</string>
  <key>PayloadDescription</key><string>Adds one removable Home Screen icon for https://will-os.limziwei2004.workers.dev/app. Requires internet and sign-in.</string>
  <key>PayloadRemovalDisallowed</key><false/>
  <key>PayloadContent</key>
  <array>
    <dict>
      <key>PayloadType</key><string>com.apple.webClip.managed</string>
      <key>PayloadVersion</key><integer>1</integer>
      <key>PayloadUUID</key><string>A9DAE89C-ACB9-45EA-8D7F-6084518D5B77</string>
      <key>PayloadIdentifier</key><string>dev.workers.limziwei2004.will-os.shortcut.icon</string>
      <key>PayloadDisplayName</key><string>WILL OS</string>
      <key>Label</key><string>WILL OS</string>
      <key>URL</key><string>https://will-os.limziwei2004.workers.dev/app</string>
      <key>FullScreen</key><true/>
      <key>IsRemovable</key><true/>
      <key>Precomposed</key><true/>
      <key>Icon</key><data>${icon.toString("base64")}</data>
    </dict>
  </array>
</dict>
</plist>
`;
}
