import type { Metadata, Viewport } from "next";
import { Geist_Mono, Inter } from "next/font/google";
import { connection } from "next/server";
import { Visitas } from "@/components/visitas";
import "./globals.css";

// La letra de toda la aplicación; en su peso más grueso (900), la de los
// titulares grandes.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "900"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/**
 * La dirección de la web, para los enlaces completos que piden las vistas
 * previas al compartir (la imagen, sobre todo). En Vercel, la de producción;
 * en el ordenador, la local.
 */
const URL_SITIO = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(URL_SITIO),
  title: {
    default: "Atlético Trelle",
    template: "%s · Atlético Trelle",
  },
  description:
    "La aplicación del Atlético Trelle: partidos y resultados, plantilla, estadísticas, votaciones de la afición y noticias del club.",
  // Al instalarla en el móvil (ver src/app/manifest.ts): el nombre bajo el
  // icono y la barra de estado del iPhone en blanco, como la cabecera.
  applicationName: "Atlético Trelle",
  // La vista previa al compartir un enlace (WhatsApp...). La imagen la pone
  // cada página con su opengraph-image (o la general, app/opengraph-image).
  openGraph: {
    siteName: "Atlético Trelle",
    locale: "es_ES",
    type: "website",
  },
  appleWebApp: {
    capable: true,
    title: "Atlético Trelle",
    statusBarStyle: "default",
  },
};

// "cover" deja que la barra de navegación inferior use el espacio de la zona
// segura del móvil (la barra de gestos del iPhone, por ejemplo).
export const viewport: Viewport = {
  viewportFit: "cover",
  // Color de la barra del navegador en el móvil: el blanco de la cabecera.
  themeColor: "#ffffff",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // Todas las páginas se generan en cada petición: así sus scripts llevan el
  // nonce de la Content-Security-Policy (ver src/proxy.ts). Una página
  // generada de antemano no lo tendría y el navegador no la dejaría funcionar.
  await connection();

  return (
    <html
      lang="es"
      className={`${inter.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <Visitas />
      </body>
    </html>
  );
}
