import Link from "next/link";

export default function HomePage() {
  return (
    <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
      <section className="space-y-6">
        <p className="badge">AWS Bedrock · RAG memory · Short-form cinema</p>
        <h1 className="max-w-3xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl md:text-6xl">
          Make cinematic shorts from a rough idea to a TikTok-ready cut.
        </h1>
        <p className="max-w-2xl text-base text-[var(--muted)] sm:text-lg">
          Project-scoped memory keeps characters, style, and prior scenes consistent while Nova
          models draft scripts, storyboards, and clips — then MediaConvert packs 9:16 and 16:9
          exports.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/projects" className="btn btn-primary">
            Open studio
          </Link>
          <Link href="/projects/new" className="btn btn-ghost">
            New project
          </Link>
        </div>
      </section>
      <section className="panel p-5 sm:p-6">
        <h2 className="mb-4 text-lg font-semibold">Pipeline</h2>
        <ol className="space-y-3 text-sm text-[var(--muted)]">
          <li>1. Capture idea + references into RAG</li>
          <li>2. Co-write outline & screenplay (Nova Pro)</li>
          <li>3. Build shot list → Canvas storyboards</li>
          <li>4. Generate Reel multi-shot clip</li>
          <li>5. Export packs for TikTok / YouTube / Reels</li>
        </ol>
      </section>
    </div>
  );
}
