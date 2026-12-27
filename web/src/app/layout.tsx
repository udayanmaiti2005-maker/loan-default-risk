import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Credit Risk Underwriting | Home Credit PD Pipeline",
  description:
    "Leakage-free probability-of-default (PD) underwriting workbench with LGD sensitivity, calibrated risk bands, and SHAP driver explanations.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
