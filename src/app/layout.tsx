import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cinematic AI Studio",
  description: "AI creative partner for stories, cinema, and social — Chat + Studio",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <div className="min-h-screen">
          <header className="sticky top-0 z-20 border-b border-[var(--line)] bg-[color-mix(in_srgb,var(--bg)_85%,transparent)] backdrop-blur">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
              <Link href="/" className="flex items-center gap-3">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent)] text-sm font-black text-black">
                  CA
                </span>
                <div>
                  <div className="text-sm font-semibold tracking-wide">Cinematic AI Studio</div>
                  <div className="text-xs text-[var(--muted)]">Idea → Script → Shot → Export</div>
                </div>
              </Link>
              <nav className="flex items-center gap-2 text-sm">
                <Link href="/projects" className="btn btn-ghost">
                  Projects
                </Link>
                <Link href="/projects/new" className="btn btn-primary hidden sm:inline-flex">
                  New project
                </Link>
                <a
                  href="http://localhost:8000/docs"
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-ghost hidden md:inline-flex"
                >
                  API
                </a>
              </nav>
            </div>
          </header>
          <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">{children}</main>
        </div>
      </body>
    </html>
  );
}
