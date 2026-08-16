"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, type Project } from "@/lib/api";

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .listProjects()
      .then(setProjects)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold">Projects</h1>
          <p className="muted mt-1 text-sm">Each project is its own film memory + pipeline.</p>
        </div>
        <Link href="/projects/new" className="btn btn-primary">
          New project
        </Link>
      </div>

      {loading && <p className="muted">Loading…</p>}
      {error && (
        <div className="panel border-[var(--danger)] p-4 text-sm text-[var(--danger)]">
          Could not load projects. Is the API running on :8000?
          <pre className="mt-2 whitespace-pre-wrap text-xs opacity-80">{error}</pre>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((p) => (
          <Link key={p.id} href={`/projects/${p.id}`} className="panel block p-5 transition hover:border-[#3d4a5c]">
            <div className="mb-2 flex items-center justify-between gap-2">
              <h2 className="text-lg font-semibold">{p.title}</h2>
              <span className="badge">{p.status}</span>
            </div>
            <p className="muted line-clamp-3 text-sm">{p.logline || p.genre || "No logline yet"}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {(p.platform_targets || []).map((t) => (
                <span key={t} className="badge">
                  {t}
                </span>
              ))}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
