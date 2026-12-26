import type { Metadata } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import "./globals.css";

const schibsted = Schibsted_Grotesk({
  variable: "--font-schibsted",
  subsets: ["latin"],
});

const title = "Loudship: turn your shipped work into LinkedIn posts";
const description =
  "Loudship reads your merged pull requests, releases and commits on GitHub and drafts the LinkedIn post. Free, open source, and nothing is posted for you.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, siteName: "Loudship", type: "website" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${schibsted.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
