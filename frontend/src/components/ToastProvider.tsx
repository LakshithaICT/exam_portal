"use client";

import { Toaster } from "react-hot-toast";

export default function ToastProvider() {
 return (
 <Toaster
 position="top-right"
 gutter={12}
 containerClassName=""
 toastOptions={{
 duration: 3000,
 style: {
 background: "#162433",
 color: "#F8FAFC",
 border: "1px solid #223244",
 borderRadius: "12px",
 fontSize: "14px",
 fontFamily: "inherit",
 padding: "12px 16px",
 },
 success: {
 iconTheme: { primary: "oklch(62.7% 0.194 149.214)", secondary: "#081018" },
 style: { borderColor: "oklch(62.7% 0.194 149.214)", color: "oklch(62.7% 0.194 149.214)" },
 },
 error: {
 iconTheme: { primary: "#EF4444", secondary: "#081018" },
 style: { borderColor: "#EF4444", color: "#EF4444" },
 },
 }}
 />
 );
}
