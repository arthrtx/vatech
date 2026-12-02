import type { Metadata } from "next";
import { Epilogue } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/auth";
import PrecargaFeriados from "@/components/PrecargaFeriados";
import { scriptTema } from "@/lib/tema";

// Fonte da marca (a de setup.technology).
const epilogue = Epilogue({ subsets: ["latin"], variable: "--fonte-epilogue" });

export const metadata: Metadata = {
  title: "Nick Fury",
  description: "Gestão de pedidos de férias, ausências e licenças",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt" className={`${epilogue.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        {/* Aplica o tema guardado (ou o do sistema) antes de pintar. */}
        <script dangerouslySetInnerHTML={{ __html: scriptTema }} />
      </head>
      <body className="min-h-full">
        <AuthProvider>
          <PrecargaFeriados />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
