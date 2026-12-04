import type { Metadata } from "next";
import "./globals.css";
import "./boutique.css";
import "./discover-catalog.css";
export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL || "https://discover.deviaje.mx"),
  title: {
    default: "Discover by deviaje.mx",
    template: "%s | Discover by deviaje.mx",
  },
  description:
    "Tailor-made travel in Mexico, South America, Central America and the Caribbean with Discover by deviaje.mx.",
  icons: { icon: "/media/mark-orange.png" },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
