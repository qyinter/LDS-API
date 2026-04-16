import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "LDS-API — LLM Detection Schema",
  description: "Universal JSON Schema for LLM API detection and verification results",
}

const themeScript = `
(function(){
  var t = localStorage.getItem('theme') || 'light';
  document.documentElement.setAttribute('data-theme', t);
})();
`

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  )
}
