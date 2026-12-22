import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.scss";
import "./styles/animate.scss";

const outfit = Outfit({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Urban Stay",
  description: "A residential hotel in the heart of Madurai.",
  icons: {
    icon: "/images/favlogo.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className={`${outfit.variable} site-body text-base`}>{children}</body>
    </html>
  );
}
