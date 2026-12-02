import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "WorkSphere",
  description: "Project Management and Workflow Automation Platform",
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-gray-50">
        <header className="bg-white border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/"
              className="text-2xl font-bold text-blue-600"
            >
              WorkSphere
            </Link>

            <nav aria-label="Main navigation">
              <ul className="flex flex-wrap items-center gap-5">
                <li>
                  <Link href="/" className="text-gray-700 hover:text-blue-600">
                    Dashboard
                  </Link>
                </li>

                <li>
                  <Link href="/projects" className="text-gray-700 hover:text-blue-600">
                    Projects
                  </Link>
                </li>

                <li>
                  <Link href="/admin" className="text-gray-700 hover:text-blue-600">
                    Admin
                  </Link>
                </li>

                <li>
                  <Link href="/organization" className="text-gray-700 hover:text-blue-600">
                    Organization
                  </Link>
                </li>

                <li>
                  <Link href="/manager" className="text-gray-700 hover:text-blue-600">
                    Manager
                  </Link>
                </li>

                <li>
                  <Link href="/member" className="text-gray-700 hover:text-blue-600">
                    Member
                  </Link>
                </li>
              </ul>
            </nav>
          </div>
        </header>

        <main id="main-content" className="flex-1">
          {children}
        </main>
      </body>
    </html>
  );
}