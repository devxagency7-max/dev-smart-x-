import type { Metadata } from "next";
import { Syne, DM_Sans } from "next/font/google";
import "@/app/globals.css";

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

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${syne.variable} ${dmSans.variable}`}>
      <body className="bg-background-dark min-h-screen text-white antialiased">
        {children}
      </body>
    </html>
  );
}
