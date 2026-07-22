import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ExamProvider } from "@/lib/ExamContext";
import { AdminStoreProvider } from "@/lib/AdminStore";
import ToastProvider from "@/components/ToastProvider";

const geistSans = Geist({
 variable: "--font-geist-sans",
 subsets: ["latin"],
});

const geistMono = Geist_Mono({
 variable: "--font-geist-mono",
 subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "VulnHat",
  description: "Cyber security exam platform",
};

export default function RootLayout({
 children,
}: Readonly<{ children: React.ReactNode }>) {
 return (
 <html
 lang="en"
 className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
 >
 <body className="min-h-full bg-cyber-dark text-cyber-text font-sans">
 <AdminStoreProvider>
 <ExamProvider>
 {children}
 <ToastProvider />
 </ExamProvider>
 </AdminStoreProvider>
 </body>
 </html>
 );
}
