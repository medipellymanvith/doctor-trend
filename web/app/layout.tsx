import type { Metadata } from "next";
import "./globals.css";
import { AppShell } from "@/components/layout/AppShell";

export const metadata: Metadata = {
  title: "DiseaseTrack – Disease Trend Analytics",
  description:
    "Real-time disease surveillance and epidemiological trend analytics platform for physicians and public health directors.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full bg-slate-900 antialiased">
      <body className="min-h-full flex bg-[#F8FAFC]">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}

