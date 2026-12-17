import type { Metadata } from "next";
import { Nunito } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import AuthModal from "@/components/AuthModal";
import Toast from "@/components/Toast";
import MouseGlow from "@/components/MouseGlow";

const sans = Nunito({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  style: ["normal", "italic"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default:
      "Bharanii – Homemade Goodness: Spices, Chutneys, Bakery & Chocolates",
    template: "%s · Bharanii",
  },
  description:
    "Stone-ground spices, tangy chutneys, fresh-baked treats and handcrafted chocolates, made in small batches from Hubballi.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={sans.variable}>
      <body>
        <CartProvider>
          <MouseGlow />
          <Nav />
          <main>{children}</main>
          <Footer />
          <CartDrawer />
          <AuthModal />
          <Toast />
        </CartProvider>
      </body>
    </html>
  );
}
