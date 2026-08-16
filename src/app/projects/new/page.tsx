"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api";

export default function NewProjectPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [genre, setGenre] = useState("dark fantasy");
  const [logline, setLogline] = useState("");
  const [projectType, setProjectType] = useState("ONE_OFF");
  const [format, setFormat] = useState("SHORT_FILM");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const project = await api.createProject({
        title,
        genre,
        logline,
        premise: logline,
        project_type: projectType,
        format,
        platform_targets: ["tiktok", "youtube_shorts", "reels"],
      });
      router.push(`/projects/${project.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create project");
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">New project</h1>
        <p className="muted mt-1 text-sm">Seed story memory — then develop everything in Chat + Studio.</p>
      </div>
      <form onSubmit={onSubmit} className="panel space-y-4 p-5 sm:p-6">
        <label className="block space-y-1 text-sm">
          <span>Title</span>
          <input className="field" value={title} onChange={(e) => setTitle(e.target.value)} required />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block space-y-1 text-sm">
            <span>Type</span>
            <select className="field" value={projectType} onChange={(e) => setProjectType(e.target.value)}>
              <option value="ONE_OFF">One-off</option>
              <option value="SERIES">Series</option>
            </select>
          </label>
          <label className="block space-y-1 text-sm">
            <span>Format</span>
            <select className="field" value={format} onChange={(e) => setFormat(e.target.value)}>
              <option value="SHORT_FILM">Short film</option>
              <option value="MOVIE">Movie</option>
              <option value="NARRATED_STORY">Narrated story</option>
              <option value="ANIMATION">Animation</option>
              <option value="CARTOON">Cartoon</option>
              <option value="DOCUMENTARY">Documentary</option>
              <option value="SOCIAL_VIDEO">Social video</option>
              <option value="OTHER">Other</option>
            </select>
          </label>
        </div>
        <label className="block space-y-1 text-sm">
          <span>Genre</span>
          <input className="field" value={genre} onChange={(e) => setGenre(e.target.value)} />
        </label>
        <label className="block space-y-1 text-sm">
          <span>Logline / rough idea</span>
          <textarea
            className="field min-h-28"
            value={logline}
            onChange={(e) => setLogline(e.target.value)}
            placeholder="A young prince discovers his father was murdered…"
          />
        </label>
        {error && <p className="text-sm text-[var(--danger)]">{error}</p>}
        <button className="btn btn-primary w-full" disabled={busy || !title.trim()}>
          {busy ? "Creating…" : "Create project"}
        </button>
      </form>
    </div>
  );
}
