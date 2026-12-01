import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from "./components/Header";
import { AuthProvider } from "./lib/AuthContext";
import ErrorBoundary from "./components/ErrorBoundary";
import FirebaseStatusChecker from "./components/FirebaseStatusChecker";
import FirebaseWarning from "./components/FirebaseWarning";
import CrawlBotDetector from "./components/CrawlBotDetector";
import { SpeedInsights } from "@vercel/speed-insights/next";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Organization structured data
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "ChillyNovels",
    "url": "https://chillynovels.com",
    "logo": "https://chillynovels.com/favicon.png",
    "description": "Đọc truyện và chill đê!",
    "foundingDate": "2024",
    "contactPoint": {
      "@type": "ContactPoint",
      "telephone": "",
      "contactType": "customer service",
      "email": "contact@aibachkhoa.com",
      "availableLanguage": "Vietnamese"
    },
    "sameAs": [
      "https://chillynovels.com"
    ]
  };

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "ChillyNovels",
    "url": "https://chillynovels.com",
    "description": "Đọc truyện và chill đê!",
    "inLanguage": "vi-VN",
    "publisher": {
      "@type": "Organization",
      "name": "ChillyNovels"
    }
  };

  return (
    <html lang="vi">
          <head>
            <link rel="icon" type="image/png" href="/favicon.png" />
            <title>ChillyNovels</title>
            <meta name="google-adsense-account" content="ca-pub-3316914657668670" />
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
            />
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
            />
          </head>
          <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-white text-gray-900`}>
            <ErrorBoundary>
              <AuthProvider>
                {/* CrawlBot and DevTools Detector */}
                <CrawlBotDetector />
                
                {/* Firebase Warning - shows when not configured */}
                <FirebaseWarning />
                
                {/* Header at the top */}
                <Header />
                {children}
                
                {/* Firebase Status Checker - only in development */}
                {process.env.NODE_ENV === 'development' && <FirebaseStatusChecker />}
              </AuthProvider>
            </ErrorBoundary>
            <SpeedInsights />
          </body>
    </html>
  );
}
