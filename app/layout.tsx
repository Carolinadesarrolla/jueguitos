import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import ClientProviders from "@/components/ClientProviders";

const montserratAlternates = localFont({
    src: [
        {
            path: "../public/fonts/MontserratAlternates-Regular.ttf",
            weight: "400",
            style: "normal",
        },
        {
            path: "../public/fonts/MontserratAlternates-Bold.ttf",
            weight: "700",
            style: "normal",
        },
    ],
    variable: "--font-montserrat-alternates",
    display: "swap",
});

export const metadata: Metadata = {
    title: "Jueguitos — Colección de Minijuegos",
    description: "Una colección limpia, accesible y adaptable de minijuegos de colores, geografía, lógica e idiomas.",
};

export const viewport: Viewport = {
    width: "device-width",
    initialScale: 1,
    maximumScale: 5,
    viewportFit: "cover",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html
            lang="es"
            suppressHydrationWarning
            className={`${montserratAlternates.className} ${montserratAlternates.variable} h-full antialiased`}
        >
            <body className="min-h-[100dvh] flex flex-col overflow-x-hidden">
                <ClientProviders>{children}</ClientProviders>
            </body>
        </html>
    );
}
