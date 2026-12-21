import Script from "next/script";

export const Document = ({ children }) => (
  <html lang="en">
    <head>
      <Script src="/early.js" strategy="beforeInteractive" />
    </head>
    <body>{children}</body>
  </html>
);
