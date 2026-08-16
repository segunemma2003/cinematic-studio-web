"use client";

import type { MessageBlock } from "@/lib/api";

export function MessageBlocks({
  blocks,
  onAction,
}: {
  blocks?: MessageBlock[];
  onAction?: (action: string, block: MessageBlock) => void;
}) {
  if (!blocks?.length) return null;
  return (
    <div className="mt-2 space-y-2">
      {blocks.map((block, i) => {
        if (block.type === "TEXT") return null;
        return (
          <div key={i} className="rounded-xl border border-[var(--line)] bg-[#0e1218] p-3">
            <div className="mb-1 text-[10px] uppercase tracking-wide text-[var(--accent)]">{block.type}</div>
            {block.type === "CHARACTER" && (
              <div>
                <strong>{block.name}</strong>
                <p className="muted text-xs mt-1">Character card · opens in Studio Characters</p>
              </div>
            )}
            {block.type === "SCENE" && (
              <div>
                <strong>{block.title || "Scene"}</strong>
                <p className="muted text-xs mt-1">Added to project screenplay</p>
              </div>
            )}
            {block.type === "SHOT" && (
              <div>
                <strong>{block.title || "Shot"}</strong>
                <p className="muted text-xs mt-1">
                  {String(block.shot_size)} · {String(block.camera_movement)}
                </p>
              </div>
            )}
            {block.type === "LOCATION" && <strong>{block.name}</strong>}
            {block.type === "STORY" && (
              <div>
                <strong>{block.title || "Story"}</strong>
                {block.logline ? <p className="muted text-xs mt-1">{String(block.logline)}</p> : null}
              </div>
            )}
            {block.type === "SUGGESTION" && (
              <div>
                <strong>{block.title}</strong>
                <p className="mt-1 text-sm whitespace-pre-wrap">{block.body}</p>
              </div>
            )}
            {block.type === "IMAGE" && (
              <div>
                <p className="text-sm">Image asset created</p>
                {block.url ? <p className="muted truncate text-xs mt-1">{String(block.url)}</p> : null}
              </div>
            )}
            {block.actions && block.actions.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {block.actions.map((action) => (
                  <button
                    key={action}
                    type="button"
                    className="btn btn-ghost text-xs px-2 py-1"
                    onClick={() => onAction?.(action, block)}
                  >
                    {action.replaceAll("_", " ")}
                  </button>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
