import type { Metadata } from "next";
import { Inter, Source_Serif_4, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { OnRampProvider } from "@onramp-sdk/react";
import { OnRampRouteTracker } from "@onramp-sdk/react/next";
import { auth } from "@/lib/auth";
import { getSiteUrl } from "@/lib/site-url";
import { OnRampIdentify } from "@/components/OnRampIdentify";

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const serif = Source_Serif_4({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
  style: ["normal", "italic"],
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const BASE_URL = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.png", type: "image/png", sizes: "256x256" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
    shortcut: "/favicon.ico",
  },
  title: {
    default: "Upstep | AI Support Agent, Live Chat & In-App Feedback",
    template: "%s | Upstep",
  },
  description:
    "The open-source AI support agent for SaaS. It answers customers from your docs and your own API, hands off to your team in a shared inbox, and turns requests into feedback and roadmaps.",
  openGraph: {
    siteName: "Upstep",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    site: "@upstepdev",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  const analyticsKey = process.env.NEXT_PUBLIC_ONRAMP_API_KEY;

  return (
    <html lang="en" className={`${sans.variable} ${serif.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* Set the theme class before first paint to avoid a flash */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem("upstep:theme");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`,
          }}
        />
      </head>
      <body>
        {analyticsKey ? (
          <OnRampProvider apiKey={analyticsKey} host="https://ingest.getonramp.dev" appVersion="1.0.0">
            <OnRampRouteTracker />
            {session?.user?.email && <OnRampIdentify email={session.user.email} />}
            {children}
          </OnRampProvider>
        ) : children}
      </body>
    </html>
  );
}
