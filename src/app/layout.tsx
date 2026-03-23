import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "☠ CAPTCHA OF DOOM - The Worst Captcha Known to Humanity",
  description: "Prove you are human. (You can't.) A masterpiece of pure user-hostile design.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased bg-black">
        {children}
      </body>
    </html>
  );
}
