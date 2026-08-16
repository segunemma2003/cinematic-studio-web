"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  api,
  type Artifact,
  type Character,
  type ChatMessage,
  type Job,
  type Location,
  type MessageBlock,
  type Project,
  type Publication,
  type Scene,
  type Shot,
  type Story,
  type Timeline,
  type WorldEntity,
} from "@/lib/api";
import { MessageBlocks } from "@/components/MessageBlocks";

type Mode = "chat" | "studio" | "story" | "characters" | "world" | "assets" | "publish";

export default function ProjectWorkspacePage() {
  const params = useParams<{ id: string }>();
  const projectId = params.id;

  const [mode, setMode] = useState<Mode>("chat");
  const [project, setProject] = useState<Project | null>(null);
  const [story, setStory] = useState<Story | null>(null);
  const [artifacts, setArtifacts] = useState<Artifact[]>([]);
  const [characters, setCharacters] = useState<Character[]>([]);
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [shots, setShots] = useState<Shot[]>([]);
  const [timeline, setTimeline] = useState<Timeline | null>(null);
  const [chat, setChat] = useState<ChatMessage[]>([]);
  const [message, setMessage] = useState("");
  const [activeJob, setActiveJob] = useState<Job | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [credits, setCredits] = useState<number | null>(null);
  const [socialClips, setSocialClips] = useState<Record<string, unknown>[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [worldEntities, setWorldEntities] = useState<WorldEntity[]>([]);
  const [publications, setPublications] = useState<Publication[]>([]);
  const [storyDraft, setStoryDraft] = useState<Partial<Story> | null>(null);

  const [newCharacter, setNewCharacter] = useState({ name: "", age: "", personality: "", background: "" });
  const [newLocation, setNewLocation] = useState({ name: "", description: "" });
  const [newWorldEntity, setNewWorldEntity] = useState({ kind: "ORGANIZATION", name: "", description: "" });
  const [newPublication, setNewPublication] = useState({ platform: "YOUTUBE", title: "", description: "" });

  const refresh = useCallback(async () => {
    const [p, a, s, c, sc, sh, tl, msgs, me, loc, world, pubs] = await Promise.all([
      api.getProject(projectId),
      api.listArtifacts(projectId),
      api.getStory(projectId),
      api.listCharacters(projectId),
      api.listScenes(projectId),
      api.listShots(projectId),
      api.getTimeline(projectId),
      api.listMessages(projectId).catch(() => [] as ChatMessage[]),
      api.me().catch(() => null),
      api.listLocations(projectId).catch(() => [] as Location[]),
      api.listWorldEntities(projectId).catch(() => [] as WorldEntity[]),
      api.listPublications(projectId).catch(() => [] as Publication[]),
    ]);
    setProject(p);
    setArtifacts(a);
    setStory(s);
    setStoryDraft((prev) => prev ?? s);
    setCharacters(c);
    setScenes(sc);
    setShots(sh);
    setTimeline(tl);
    if (msgs.length) setChat(msgs);
    if (me) setCredits(me.credits);
    setLocations(loc);
    setWorldEntities(world);
    setPublications(pubs);
  }, [projectId]);

  useEffect(() => {
    refresh().catch((e) => setError(e.message));
  }, [refresh]);

  useEffect(() => {
    if (!activeJob || ["succeeded", "failed", "cancelled", "completed"].includes(activeJob.status)) return;
    const t = setInterval(() => {
      api.getJob(activeJob.id).then(setActiveJob).catch(() => undefined);
    }, 2000);
    return () => clearInterval(t);
  }, [activeJob]);

  useEffect(() => {
    if (activeJob?.status === "succeeded" || activeJob?.status === "completed") {
      refresh().catch(() => undefined);
    }
  }, [activeJob?.status, refresh]);

  const latestByType = useMemo(() => {
    const map: Record<string, Artifact> = {};
    for (const a of artifacts) {
      if (!map[a.type] || a.version > map[a.type].version) map[a.type] = a;
    }
    return map;
  }, [artifacts]);

  async function run(label: string, fn: () => Promise<unknown>) {
    setBusy(label);
    setError(null);
    try {
      const result = await fn();
      if (result && typeof result === "object" && "job_type" in (result as object)) {
        setActiveJob(result as Job);
      }
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Action failed");
    } finally {
      setBusy(null);
    }
  }

  async function sendChat(e: React.FormEvent) {
    e.preventDefault();
    if (!message.trim()) return;
    const userText = message.trim();
    setMessage("");
    setChat((c) => [...c, { role: "user", content: userText, blocks: [{ type: "TEXT", text: userText }] }]);
    setBusy("chat");
    try {
      const res = await api.chat(projectId, userText);
      setChat((c) => [
        ...c,
        {
          role: "assistant",
          content: res.reply,
          blocks: res.blocks,
          citations: res.citations,
          id: res.message_id,
        },
      ]);
      if (typeof res.credits_remaining === "number") setCredits(res.credits_remaining);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Chat failed");
    } finally {
      setBusy(null);
    }
  }

  function onBlockAction(action: string, block: MessageBlock) {
    if (action === "OPEN_IN_STUDIO") {
      if (block.type === "CHARACTER") setMode("characters");
      else setMode("studio");
    }
    if (action === "ACCEPT" && block.suggestion_id) {
      run("accept", () => api.suggestionAction(projectId, String(block.suggestion_id), "ACCEPT"));
    }
    if (action === "REJECT" && block.suggestion_id) {
      run("reject", () => api.suggestionAction(projectId, String(block.suggestion_id), "REJECT"));
    }
    if (action === "GENERATE_IMAGE") {
      const prompt = String(block.visual_prompt || block.name || block.title || "cinematic concept");
      run("image", () => api.generateImage(projectId, prompt, true));
    }
  }

  async function createCharacter(e: React.FormEvent) {
    e.preventDefault();
    if (!newCharacter.name.trim()) return;
    await run("new-character", () => api.createCharacter(projectId, newCharacter));
    setNewCharacter({ name: "", age: "", personality: "", background: "" });
  }

  async function createLocation(e: React.FormEvent) {
    e.preventDefault();
    if (!newLocation.name.trim()) return;
    await run("new-location", () => api.createLocation(projectId, newLocation));
    setNewLocation({ name: "", description: "" });
  }

  async function createWorldEntity(e: React.FormEvent) {
    e.preventDefault();
    if (!newWorldEntity.name.trim()) return;
    await run("new-world-entity", () => api.createWorldEntity(projectId, newWorldEntity));
    setNewWorldEntity({ kind: "ORGANIZATION", name: "", description: "" });
  }

  async function saveStory(e: React.FormEvent) {
    e.preventDefault();
    if (!storyDraft) return;
    await run("save-story", () => api.updateStory(projectId, storyDraft));
  }

  async function createPublication(e: React.FormEvent) {
    e.preventDefault();
    if (!newPublication.title.trim()) return;
    await run("new-publication", () => api.createPublication(projectId, newPublication));
    setNewPublication({ platform: "YOUTUBE", title: "", description: "" });
  }

  const tabs: { id: Mode; label: string }[] = [
    { id: "chat", label: "Chat" },
    { id: "studio", label: "Studio" },
    { id: "story", label: "Story" },
    { id: "characters", label: "Characters" },
    { id: "world", label: "World" },
    { id: "assets", label: "Assets" },
    { id: "publish", label: "Publish" },
  ];

  if (!project) {
    return <p className="muted">{error || "Loading workspace…"}</p>;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="mb-1 flex items-center gap-2 text-xs text-[var(--muted)]">
            <Link href="/projects">Projects</Link>
            <span>/</span>
            <span>{project.project_type || "ONE_OFF"} · {project.format || "SHORT_FILM"}</span>
            {credits !== null && <span className="badge">{credits} credits</span>}
          </div>
          <h1 className="text-3xl font-semibold">{project.title}</h1>
          <p className="muted mt-1 max-w-2xl text-sm">{project.logline || story?.logline || "No logline yet — talk to the AI"}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(project.platform_targets || []).map((t) => (
            <span key={t} className="badge">{t}</span>
          ))}
        </div>
      </div>

      <nav className="flex flex-wrap gap-1 border-b border-[var(--line)] pb-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`btn text-sm ${mode === t.id ? "btn-primary" : "btn-ghost"}`}
            onClick={() => setMode(t.id)}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {error && <div className="panel p-3 text-sm text-[var(--danger)]">{error}</div>}

      {activeJob && (
        <div className="panel p-4">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span>
              Job <strong>{activeJob.job_type}</strong> · {activeJob.status}
            </span>
            <span className="muted">{activeJob.progress}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-[#0e1218]">
            <div className="h-full bg-[var(--accent)] transition-all" style={{ width: `${activeJob.progress}%` }} />
          </div>
        </div>
      )}

      {mode === "chat" && (
        <div className="grid gap-4 lg:grid-cols-[1.4fr_0.8fr]">
          <section className="panel flex min-h-[520px] flex-col p-4">
            <h2 className="mb-3 text-lg font-semibold">Creative partner</h2>
            <div className="mb-3 flex-1 space-y-3 overflow-y-auto rounded-xl bg-[#0e1218] p-3">
              {chat.length === 0 && (
                <p className="muted text-sm">
                  Try: “I want to make a cinematic fantasy series about a young prince who discovers his father was murdered.”
                </p>
              )}
              {chat.map((line, i) => (
                <div
                  key={line.id || i}
                  className={`rounded-lg px-3 py-2 text-sm ${
                    line.role === "user" ? "bg-[var(--panel-2)]" : "bg-[#1a2430]"
                  }`}
                >
                  <div className="mb-1 text-[10px] uppercase tracking-wide text-[var(--muted)]">{line.role}</div>
                  <div className="whitespace-pre-wrap">{line.content}</div>
                  <MessageBlocks blocks={line.blocks} onAction={onBlockAction} />
                </div>
              ))}
            </div>
            <form onSubmit={sendChat} className="flex gap-2">
              <input
                className="field"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Talk to your writer / director / producer…"
              />
              <button className="btn btn-primary" disabled={busy === "chat"}>
                Send
              </button>
            </form>
          </section>

          <section className="panel space-y-3 p-4">
            <h2 className="text-lg font-semibold">Quick pipeline</h2>
            <div className="grid gap-2">
              <button className="btn btn-ghost" disabled={!!busy} onClick={() => run("outline", () => api.generateOutline(projectId))}>
                Generate outline
              </button>
              <button className="btn btn-ghost" disabled={!!busy} onClick={() => run("screenplay", () => api.generateScreenplay(projectId))}>
                Generate screenplay
              </button>
              <button className="btn btn-ghost" disabled={!!busy} onClick={() => run("shots", () => api.generateShotList(projectId))}>
                Generate shot list
              </button>
              <button className="btn btn-ghost" disabled={!!busy} onClick={() => run("boards", () => api.generateStoryboard(projectId))}>
                Generate storyboards
              </button>
              <button className="btn btn-ghost" disabled={!!busy} onClick={() => run("video", () => api.generateVideo(projectId))}>
                Generate video
              </button>
            </div>
            <div className="border-t border-[var(--line)] pt-3">
              <h3 className="mb-2 text-sm font-medium">Project snapshot</h3>
              <p className="muted text-xs">{characters.length} characters · {scenes.length} scenes · {shots.length} shots</p>
            </div>
          </section>
        </div>
      )}

      {mode === "studio" && (
        <div className="grid gap-4 lg:grid-cols-[240px_1fr]">
          <aside className="panel space-y-3 p-4">
            <h2 className="text-sm font-semibold">Scenes</h2>
            {scenes.length === 0 && <p className="muted text-xs">No scenes yet — create via Chat</p>}
            {scenes.map((s) => (
              <div key={s.id} className="rounded-lg border border-[var(--line)] p-2 text-sm">
                <strong>{s.title}</strong>
                <p className="muted text-xs mt-1 line-clamp-2">{s.description}</p>
              </div>
            ))}
            <h2 className="pt-2 text-sm font-semibold">Shots</h2>
            {shots.map((s) => (
              <div key={s.id} className="rounded-lg border border-[var(--line)] p-2 text-xs">
                {s.title || "Shot"} · {s.shot_size} · {s.camera_movement}
              </div>
            ))}
          </aside>
          <section className="panel space-y-4 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold">Timeline</h2>
              <button className="btn btn-ghost text-sm" onClick={() => setMode("chat")}>
                Ask AI
              </button>
            </div>
            <div className="rounded-xl bg-[#0e1218] p-3 min-h-40">
              {!timeline && <p className="muted text-sm">Loading timeline…</p>}
              {timeline?.tracks.map((track) => (
                <div key={track.id} className="mb-3">
                  <div className="mb-1 text-[10px] uppercase tracking-wide text-[var(--muted)]">
                    {track.name} ({track.track_type})
                  </div>
                  <div className="flex gap-1 overflow-x-auto pb-1">
                    {track.clips.length === 0 && (
                      <span className="muted text-xs">Empty — shots from Chat land on Video</span>
                    )}
                    {track.clips.map((clip) => (
                      <div
                        key={clip.id}
                        className="min-w-[100px] rounded-md border border-[var(--accent)]/40 bg-[var(--panel-2)] px-2 py-2 text-xs"
                        style={{ width: Math.max(80, (clip.end_sec - clip.start_sec) * 12) }}
                      >
                        <div className="font-medium truncate">{clip.label || "Clip"}</div>
                        <div className="muted">
                          {clip.start_sec.toFixed(1)}s–{clip.end_sec.toFixed(1)}s
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="grid gap-2 sm:grid-cols-3">
              <button className="btn btn-ghost" disabled={!!busy} onClick={() => run("boards", () => api.generateStoryboard(projectId))}>
                Storyboards
              </button>
              <button className="btn btn-ghost" disabled={!!busy} onClick={() => run("video", () => api.generateVideo(projectId))}>
                Generate video
              </button>
              <button className="btn btn-primary" disabled={!!busy} onClick={() => run("export", () => api.createExport(projectId))}>
                Export packs
              </button>
            </div>
          </section>
        </div>
      )}

      {mode === "story" && storyDraft && (
        <form onSubmit={saveStory} className="panel space-y-4 p-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">{story?.title || "Main Story"}</h2>
            <button className="btn btn-primary text-sm" disabled={busy === "save-story"}>
              {busy === "save-story" ? "Saving…" : "Save story bible"}
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {(
              [
                ["logline", "Logline"],
                ["premise", "Premise"],
                ["theme", "Theme"],
                ["tone", "Tone"],
                ["audience", "Audience"],
                ["conflict", "Conflict"],
                ["stakes", "Stakes"],
                ["ending", "Ending"],
              ] as [keyof Story, string][]
            ).map(([key, label]) => (
              <label key={key} className="block space-y-1 text-sm">
                <span className="muted text-xs uppercase">{label}</span>
                <input
                  className="field"
                  value={(storyDraft[key] as string) || ""}
                  onChange={(e) => setStoryDraft((d) => ({ ...d, [key]: e.target.value }))}
                />
              </label>
            ))}
          </div>
          <label className="block space-y-1 text-sm">
            <span className="muted text-xs uppercase">Synopsis</span>
            <textarea
              className="field min-h-28"
              value={storyDraft.synopsis || ""}
              onChange={(e) => setStoryDraft((d) => ({ ...d, synopsis: e.target.value }))}
            />
          </label>
          <button
            type="button"
            className="btn btn-ghost text-sm"
            disabled={!!busy}
            onClick={() => run("branch", () => api.createStoryBranch(projectId, "Alternate version"))}
          >
            Create alternate story branch
          </button>
        </form>
      )}

      {mode === "characters" && (
        <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
          <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 content-start">
            {characters.length === 0 && <p className="muted">No characters yet — create one or ask Chat.</p>}
            {characters.map((c) => (
              <article key={c.id} className="panel p-4">
                <h3 className="font-semibold">{c.name}</h3>
                <p className="muted text-xs mt-1">{c.age || "Age TBA"}</p>
                <p className="mt-2 text-sm whitespace-pre-wrap">{c.personality || c.background || "—"}</p>
              </article>
            ))}
          </section>
          <form onSubmit={createCharacter} className="panel h-fit space-y-2 p-4">
            <h3 className="text-sm font-semibold">New character</h3>
            <input
              className="field"
              placeholder="Name"
              value={newCharacter.name}
              onChange={(e) => setNewCharacter((c) => ({ ...c, name: e.target.value }))}
              required
            />
            <input
              className="field"
              placeholder="Age"
              value={newCharacter.age}
              onChange={(e) => setNewCharacter((c) => ({ ...c, age: e.target.value }))}
            />
            <textarea
              className="field min-h-20"
              placeholder="Personality"
              value={newCharacter.personality}
              onChange={(e) => setNewCharacter((c) => ({ ...c, personality: e.target.value }))}
            />
            <textarea
              className="field min-h-20"
              placeholder="Background"
              value={newCharacter.background}
              onChange={(e) => setNewCharacter((c) => ({ ...c, background: e.target.value }))}
            />
            <button className="btn btn-primary w-full text-sm" disabled={busy === "new-character"}>
              Add character
            </button>
          </form>
        </div>
      )}

      {mode === "world" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <section className="space-y-3">
            <h2 className="text-lg font-semibold">Locations</h2>
            <div className="grid gap-3">
              {locations.length === 0 && <p className="muted text-sm">No locations yet.</p>}
              {locations.map((l) => (
                <article key={l.id} className="panel p-3">
                  <strong>{l.name}</strong>
                  <p className="muted mt-1 text-xs whitespace-pre-wrap">{l.description || "—"}</p>
                </article>
              ))}
            </div>
            <form onSubmit={createLocation} className="panel space-y-2 p-4">
              <h3 className="text-sm font-semibold">New location</h3>
              <input
                className="field"
                placeholder="Name"
                value={newLocation.name}
                onChange={(e) => setNewLocation((l) => ({ ...l, name: e.target.value }))}
                required
              />
              <textarea
                className="field min-h-20"
                placeholder="Description"
                value={newLocation.description}
                onChange={(e) => setNewLocation((l) => ({ ...l, description: e.target.value }))}
              />
              <button className="btn btn-ghost w-full text-sm" disabled={busy === "new-location"}>
                Add location
              </button>
            </form>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold">World entities</h2>
            <div className="grid gap-3">
              {worldEntities.length === 0 && <p className="muted text-sm">No world entities yet.</p>}
              {worldEntities.map((w) => (
                <article key={w.id} className="panel p-3">
                  <div className="mb-1 flex items-center justify-between">
                    <strong>{w.name}</strong>
                    <span className="badge">{w.kind}</span>
                  </div>
                  <p className="muted text-xs whitespace-pre-wrap">{w.description || "—"}</p>
                </article>
              ))}
            </div>
            <form onSubmit={createWorldEntity} className="panel space-y-2 p-4">
              <h3 className="text-sm font-semibold">New world entity</h3>
              <select
                className="field"
                value={newWorldEntity.kind}
                onChange={(e) => setNewWorldEntity((w) => ({ ...w, kind: e.target.value }))}
              >
                {["COUNTRY", "CITY", "KINGDOM", "ORGANIZATION", "CULTURE", "SPECIES", "RELIGION", "TECHNOLOGY", "MAGIC_SYSTEM", "HISTORICAL_EVENT", "OTHER"].map(
                  (k) => (
                    <option key={k} value={k}>
                      {k.replaceAll("_", " ")}
                    </option>
                  ),
                )}
              </select>
              <input
                className="field"
                placeholder="Name"
                value={newWorldEntity.name}
                onChange={(e) => setNewWorldEntity((w) => ({ ...w, name: e.target.value }))}
                required
              />
              <textarea
                className="field min-h-20"
                placeholder="Description / rules"
                value={newWorldEntity.description}
                onChange={(e) => setNewWorldEntity((w) => ({ ...w, description: e.target.value }))}
              />
              <button className="btn btn-ghost w-full text-sm" disabled={busy === "new-world-entity"}>
                Add world entity
              </button>
            </form>
          </section>
        </div>
      )}

      {mode === "assets" && (
        <section className="panel p-4 space-y-3">
          <h2 className="text-lg font-semibold">Artifacts & assets</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {Object.values(latestByType).map((a) => (
              <article key={a.id} className="rounded-xl border border-[var(--line)] bg-[#0e1218] p-3">
                <div className="mb-1 flex justify-between gap-2">
                  <strong className="text-sm">{a.title || a.type}</strong>
                  <span className="badge">v{a.version}</span>
                </div>
                <pre className="max-h-32 overflow-auto whitespace-pre-wrap text-xs text-[var(--muted)]">
                  {String((a.content as { text?: string }).text || JSON.stringify(a.content, null, 2)).slice(0, 800)}
                </pre>
              </article>
            ))}
          </div>
        </section>
      )}

      {mode === "publish" && (
        <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
          <div className="space-y-4">
            <section className="panel space-y-3 p-4">
              <h2 className="text-lg font-semibold">Social clips</h2>
              <button
                className="btn btn-primary text-sm"
                disabled={!!busy}
                onClick={() =>
                  run("social", async () => {
                    const res = await api.socialClips(projectId, 5);
                    setSocialClips(res.clips);
                  })
                }
              >
                Turn into 5 TikToks / Shorts
              </button>
              <div className="grid gap-2 sm:grid-cols-2">
                {socialClips.map((clip, i) => (
                  <article key={i} className="rounded-xl border border-[var(--line)] p-3 text-sm">
                    <strong>{String(clip.title)}</strong>
                    <p className="muted mt-1 text-xs">{String(clip.caption)}</p>
                    <p className="mt-2 text-xs">{String((clip.hashtags as string[])?.join(" "))}</p>
                  </article>
                ))}
              </div>
              <button className="btn btn-ghost text-sm" disabled={!!busy} onClick={() => run("export", () => api.createExport(projectId))}>
                Export 9:16 + 16:9 packs
              </button>
            </section>

            <section className="panel space-y-3 p-4">
              <h2 className="text-lg font-semibold">Publications</h2>
              {publications.length === 0 && <p className="muted text-sm">No publications yet.</p>}
              <div className="grid gap-2 sm:grid-cols-2">
                {publications.map((pub) => (
                  <article key={pub.id} className="rounded-xl border border-[var(--line)] p-3 text-sm">
                    <div className="mb-1 flex items-center justify-between">
                      <strong>{pub.title || pub.platform}</strong>
                      <span className="badge">{pub.status}</span>
                    </div>
                    <p className="muted text-xs">{pub.platform}</p>
                    {pub.status === "DRAFT" && (
                      <button
                        className="btn btn-ghost mt-2 w-full text-xs"
                        disabled={!!busy}
                        onClick={() =>
                          run("publish", () =>
                            api.publishNow(projectId, pub.id, artifacts.find((a) => a.type === "clip")?.s3_uri || "s3://mock/preview.mp4"),
                          )
                        }
                      >
                        Publish now
                      </button>
                    )}
                    {pub.url && (
                      <a href={pub.url} target="_blank" rel="noreferrer" className="mt-2 block truncate text-xs text-[var(--ok)]">
                        {pub.url}
                      </a>
                    )}
                  </article>
                ))}
              </div>
            </section>
          </div>

          <form onSubmit={createPublication} className="panel h-fit space-y-2 p-4">
            <h3 className="text-sm font-semibold">New publication draft</h3>
            <select
              className="field"
              value={newPublication.platform}
              onChange={(e) => setNewPublication((p) => ({ ...p, platform: e.target.value }))}
            >
              {["YOUTUBE", "TIKTOK", "INSTAGRAM", "OTHER"].map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
            <input
              className="field"
              placeholder="Title"
              value={newPublication.title}
              onChange={(e) => setNewPublication((p) => ({ ...p, title: e.target.value }))}
              required
            />
            <textarea
              className="field min-h-20"
              placeholder="Description"
              value={newPublication.description}
              onChange={(e) => setNewPublication((p) => ({ ...p, description: e.target.value }))}
            />
            <button className="btn btn-primary w-full text-sm" disabled={busy === "new-publication"}>
              Create draft
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
