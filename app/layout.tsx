import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Neurix AI",
  description: "A simple, fast, and intelligent AI assistant.",
};

// Runs before hydration so the correct theme class is present on the very
// first paint — this is what keeps dark/light switching flash-free without
// pulling in a theme library. It only ever touches localStorage and a
// class on <html>; nothing here is user-controllable content.
const THEME_INIT_SCRIPT = `
(function () {
  try {
    var stored = localStorage.getItem('neurix-ai-theme');
    var theme = stored === 'light' || stored === 'dark'
      ? stored
      : (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', theme === 'dark');
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
