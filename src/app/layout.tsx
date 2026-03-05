import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { Analytics } from "@vercel/analytics/next"

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const viewport: Viewport = {
  themeColor: '#050505',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL('https://moneychaser.vercel.app'),
  title: {
    default: "MoneyChaser | Stop Wasting Money on Subscriptions",
    template: "%s | MoneyChaser"
  },
  description: "The easiest way to find and cancel hidden subscriptions. Save hundreds of dollars in minutes with our AI-powered forensic audit.",
  openGraph: {
    title: 'MoneyChaser | Stop Wasting Money on Subscriptions',
    description: 'The easiest way to find and cancel hidden subscriptions. Save hundreds of dollars in minutes with our AI-powered forensic audit.',
    url: 'https://moneychaser.vercel.app',
    siteName: 'MoneyChaser',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MoneyChaser | Stop Wasting Money on Subscriptions',
    description: 'The easiest way to find and cancel hidden subscriptions. Save hundreds of dollars in minutes.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                const html = document.documentElement;
                const body = document.body;
                if (html) {
                  const attrs = html.getAttributeNames();
                  attrs.forEach(attr => {
                    if (attr.startsWith('data-') && !attr.startsWith('data-theme')) {
                      html.removeAttribute(attr);
                    }
                  });
                }
                if (body) {
                  const bodyAttrs = body.getAttributeNames();
                  bodyAttrs.forEach(attr => {
                    if (attr.startsWith('data-')) {
                      body.removeAttribute(attr);
                    }
                  });
                }
              })();
            `,
          }}
        />
      </head>
      <body
        className={cn("min-h-screen bg-background font-sans antialiased", inter.variable)}
        suppressHydrationWarning
      >
        {children}
        <Analytics />
      </body>
    </html>
  );
}
