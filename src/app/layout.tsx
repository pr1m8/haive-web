import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import "./theme-variables.css";
import { EnhancedThemeProvider } from "@haive/ui/theme";
import { Toaster } from "@haive/ui"
import { PWAInstallPrompt } from "@/components/pwa-install-prompt";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Staidium",
  description: "AI-powered platform for modern workflows",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Staidium",
  },
  formatDetection: {
    telephone: false,
  },
  other: {
    "mobile-web-app-capable": "yes",
    "apple-mobile-web-app-capable": "yes",
    "apple-mobile-web-app-status-bar-style": "default",
    "apple-mobile-web-app-title": "Staidium",
    "msapplication-TileColor": "#0066cc",
    "msapplication-config": "/browserconfig.xml",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className="overflow-x-hidden">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no, user-scalable=no, viewport-fit=cover" />
        <meta name="theme-color" content="#0066cc" />
        <link rel="icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" href="/icons/icon-192x192.png" />
        <style>
          {`
            html, body {
              height: 100%;
              margin: 0;
              padding: 0;
              overflow-x: hidden;
              background-color: #111827; /* gray-900 */
            }

            #__next, body {
              display: flex;
              flex-direction: column;
              min-height: 100%;
            }

            /* Prevent overscroll */
            html {
              overscroll-behavior: none;
            }
            
            /* Fix for content height issues */
            body {
              position: relative;
              overflow-y: auto;
              overscroll-behavior-y: none;
            }
            
            /* Set body as scroll container */
            body {
              overflow-anchor: none;
              height: 100vh; /* Use viewport height */
              max-height: 100vh; /* Enforce max height */
            }
            
            /* Prevent scrolling beyond content */
            body:after {
              content: '';
              display: block;
              height: 0;
              visibility: hidden;
              overflow: hidden;
            }
          `}
        </style>
      </head>
      <body className={`${inter.className} bg-gray-900 text-gray-200`}>
        <EnhancedThemeProvider
          defaultTheme={{
            mode: "dark",
            color: "blue",
            radius: "medium",
            themePack: "none",
          }}
        >
          {children}
          <Toaster />
          <PWAInstallPrompt />
        </EnhancedThemeProvider>
      </body>
    </html>
  );
}
