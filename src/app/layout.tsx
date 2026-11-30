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
    "An interactive 3D storybook 404 experience where Pipkin helps visitors recover misplaced pages and lost objects.",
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
      <body className="min-h-full flex flex-col bg-cream text-brown selection:bg-berry selection:text-cream">
        {children}
      </body>
    </html>
  );
}
