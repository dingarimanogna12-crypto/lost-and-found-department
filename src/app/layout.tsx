import type { Metadata } from "next";
import { Fraunces, Fredoka } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const fredoka = Fredoka({
  subsets: ["latin"],
  variable: "--font-fredoka",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "The Lost & Found Department",
    template: "%s | The Lost & Found Department",
  },
  description:
    "An interactive 3D mystery archive where Inspector Pipkin investigates misplaced pages, lost objects, and recovered destinations.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${fredoka.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-cream text-brown selection:bg-berry selection:text-brown">
        {children}
      </body>
    </html>
  );
}
