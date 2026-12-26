import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SDM Institute of Ayurveda & Hospital — Google Workspace Account Portal",
  description:
    "Official Google Workspace (@sdmayurbangalore.in) account registration portal for SDM Institute of Ayurveda & Hospital, Bengaluru. Developed by Darshan Rao (Sysadmin SDMIAH).",
  icons: {
    icon: "/sdm-logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Lexend:wght@400;500;600;700&family=Source+Sans+3:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="min-h-screen antialiased selection:bg-emerald-200 selection:text-emerald-950">
        {children}
      </body>
    </html>
  );
}
