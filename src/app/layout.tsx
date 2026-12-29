import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import { StorefrontShell } from "@/components/StorefrontShell";
import { getStorefrontData } from "@/sanity/fetchers";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "JINRAAJ ACCESSORIES | 2-Wheeler Accessories, EV 2-Wheeler Parts & Wholesale",
  description:
    "Shop 2-wheeler accessories, EV 2-wheeler parts, ISI & ECE helmets, riding gear, chargers, controllers & wholesale bulk supply across India. By Jain Sons Enterprises.",
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
  openGraph: {
    title: "JINRAAJ ACCESSORIES | 2-Wheeler Accessories & EV Parts",
    description:
      "Genuine 2-wheeler accessories, EV 2-wheeler spare parts & authorised wholesale supply across India.",
    images: ["/logo.jpg"],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const data = await getStorefrontData();

  return (
    <html lang="en" className={poppins.variable}>
      <body className="min-h-screen bg-white font-sans text-ink antialiased">
        <StoreProvider initialData={data}>
          <StorefrontShell>{children}</StorefrontShell>
        </StoreProvider>
      </body>
    </html>
  );
}
