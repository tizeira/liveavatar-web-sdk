import "./globals.css";
import type { Metadata, Viewport } from "next";
import { SessionProvider } from "../src/components/providers/SessionProvider";
import { Toaster } from "sonner";
import { OutageBanner } from "../src/components/OutageBanner";

export const metadata: Metadata = {
  title: "Victoria - Tu asesora de cuidado de la piel | Vélora",
  description:
    "Victoria es la asesora virtual de Vélora. Te acompaña a usar tus productos y a armar tu rutina de cuidado de la piel.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="min-h-dvh bg-[#f7f6f2] antialiased">
        <SessionProvider>{children}</SessionProvider>
        <Toaster position="top-center" richColors />
        <OutageBanner />
      </body>
    </html>
  );
}
