import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ 
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "MCP Hub - AI Plugin Store",
  description: "Discover, install, and manage MCP Servers for your AI assistants. One-click installation for Claude, ChatGPT, and more.",
  keywords: ["MCP", "Model Context Protocol", "AI", "Claude", "ChatGPT", "plugins", "tools"],
  authors: [{ name: "MCP Hub Team" }],
  openGraph: {
    title: "MCP Hub - AI Plugin Store",
    description: "Discover, install, and manage MCP Servers for your AI assistants.",
    url: "https://mcphub.dev",
    siteName: "MCP Hub",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} font-sans antialiased bg-gray-950 text-gray-100 min-h-screen`}>
        {children}
      </body>
    </html>
  );
}
