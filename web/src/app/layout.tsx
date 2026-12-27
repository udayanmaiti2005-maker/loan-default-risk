import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Loan Risk Explorer | Credit Default & Underwriting Workbench",
  description:
    "Plain-English loan default risk calculator and underwriting workbench powered by calibrated credit-risk modeling.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#f8f9fa] text-slate-800 antialiased">
        {children}
      </body>
    </html>
  );
}
