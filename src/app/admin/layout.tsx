import type { Metadata } from "next";
import { Syne, DM_Sans } from "next/font/google";
import "@/app/globals.css";
import "@/app/admin-theme.css";

const syne = Syne({
  subsets: ["latin"],
  variable: "--font-syne",
  weight: ["400", "700", "800"],
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  weight: ["400", "500", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Admin | DevSmartX",
  description: "DevSmartX Admin Dashboard",
  robots: { index: false, follow: false },
  icons: {
    icon: "/logo-circle.png",
    shortcut: "/logo-circle.png",
    apple: "/logo-circle.png",
  },
};

/**
 * Applies the saved light/dark preference before the first paint, so the
 * console never flashes the wrong theme on load.
 */
const themeBootstrap = `
(function () {
  try {
    var stored = localStorage.getItem("devsmartx_admin_theme");
    document.documentElement.setAttribute("data-admin-theme", stored === "light" ? "light" : "dark");
  } catch (e) {
    document.documentElement.setAttribute("data-admin-theme", "dark");
  }
})();
`;

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-admin-theme="dark" className={`${syne.variable} ${dmSans.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootstrap }} />
        <link rel="manifest" href="/manifest.webmanifest" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="DevSmartX Admin" />
        <link rel="apple-touch-icon" href="/logo-circle.png" />
      </head>
      <body className="bg-background-dark min-h-screen text-white antialiased">{children}</body>
    </html>
  );
}
