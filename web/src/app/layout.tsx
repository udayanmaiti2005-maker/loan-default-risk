import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Credit Risk Explorer | Editorial Underwriting Workbench",
  description:
    "Dark editorial loan default risk explorer and underwriting workbench powered by calibrated credit-risk modeling.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#0A0C0E] text-[#EDE7DC] antialiased">
        {children}
      </body>
    </html>
  );
}
