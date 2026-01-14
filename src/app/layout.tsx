import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Tax Optimizer | 2025 Federal Tax Estimator",
  description: "A chat-first tax optimization platform that helps you understand your federal tax outcome, identify deductions and credits, and maximize your refund.",
  keywords: ["tax", "taxes", "tax estimator", "tax calculator", "federal taxes", "deductions", "credits", "refund"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className={`${inter.variable} font-sans antialiased h-full`}>
        {children}
      </body>
    </html>
  );
}
