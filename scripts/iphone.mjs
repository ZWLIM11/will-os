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
