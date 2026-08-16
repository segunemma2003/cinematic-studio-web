const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000/api/v1";

export type Project = {
  id: string;
  title: string;
  genre?: string | null;
  logline?: string | null;
  platform_targets: string[];
  style_profile: Record<string, unknown>;
  status: string;
  project_type: string;
  format: string;
  premise?: string | null;
  synopsis?: string | null;
  theme?: string | null;
  tone?: string | null;
  audience?: string | null;
  conflict?: string | null;
  stakes?: string | null;
  created_at: string;
  updated_at: string;
};

export type Artifact = {
  id: string;
  project_id: string;
  type: string;
  version: number;
  title?: string | null;
  content: Record<string, unknown>;
  s3_uri?: string | null;
  approved: boolean;
  status: string;
  asset_id?: string | null;
  created_at: string;
  updated_at: string;
};

export type Job = {
  id: string;
  project_id: string;
  job_type: string;
  status: string;
  progress: number;
  provider: string;
  input_payload: Record<string, unknown>;
  result_payload: Record<string, unknown>;
  error_message?: string | null;
  external_job_id?: string | null;
  result_asset_id?: string | null;
  cost_credits: number;
  created_at: string;
  updated_at: string;
};

export type MessageBlock = {
  type: string;
  text?: string;
  title?: string;
  body?: string;
  name?: string;
  story_id?: string;
  character_id?: string;
  location_id?: string;
  scene_id?: string;
  shot_id?: string;
  asset_id?: string;
  suggestion_id?: string;
  url?: string;
  shot_size?: string;
  camera_movement?: string;
  actions?: string[];
  [key: string]: unknown;
};

export type ChatMessageOut = {
  id: string;
  role: string;
  content: string;
  blocks: MessageBlock[];
  citations: Record<string, unknown>[];
  tool_calls: Record<string, unknown>[];
  created_at: string;
};

// Local chat transcript shape used while a conversation is in flight (before/without a persisted id)
export type ChatMessage = {
  id?: string | null;
  role: "user" | "assistant" | string;
  content: string;
  blocks?: MessageBlock[];
  citations?: Record<string, unknown>[];
  created_at?: string;
};

export type ChatReply = {
  reply: string;
  citations: Record<string, unknown>[];
  message_id?: string | null;
  blocks: MessageBlock[];
  tool_calls: Record<string, unknown>[];
  intent?: string | null;
  credits_remaining?: number | null;
};

export type Story = {
  id: string;
  project_id: string;
  title: string;
  is_main: boolean;
  idea?: string | null;
  premise?: string | null;
  logline?: string | null;
  synopsis?: string | null;
  genre?: string | null;
  theme?: string | null;
  tone?: string | null;
  audience?: string | null;
  conflict?: string | null;
  stakes?: string | null;
  structure: Record<string, unknown>;
  plot: Record<string, unknown>;
  character_arcs: Record<string, unknown>;
  ending?: string | null;
  bible: Record<string, unknown>;
  created_at: string;
  updated_at: string;
};

export type StoryVersion = {
  id: string;
  story_id: string;
  label: string;
  branch_name: string;
  snapshot: Record<string, unknown>;
  is_active: boolean;
  created_at: string;
};

export type Character = {
  id: string;
  project_id: string;
  name: string;
  age?: string | null;
  personality?: string | null;
  background?: string | null;
  motivation?: string | null;
  goal?: string | null;
  fear?: string | null;
  strengths?: string | null;
  weaknesses?: string | null;
  arc?: string | null;
  appearance?: string | null;
  clothing?: string | null;
  voice?: string | null;
  created_at: string;
  updated_at: string;
};

export type Location = {
  id: string;
  project_id: string;
  name: string;
  description?: string | null;
  architecture?: string | null;
  environment?: string | null;
  weather?: string | null;
  time_period?: string | null;
  visual_style?: string | null;
  created_at: string;
  updated_at: string;
};

export type WorldEntity = {
  id: string;
  project_id: string;
  kind: string;
  name: string;
  description?: string | null;
  rules: Record<string, unknown>;
  created_at: string;
  updated_at: string;
};

export type Episode = {
  id: string;
  project_id: string;
  title: string;
  number: number;
  season_id?: string | null;
  logline?: string | null;
  synopsis?: string | null;
  created_at: string;
  updated_at: string;
};

export type Scene = {
  id: string;
  project_id: string;
  title: string;
  number: number;
  act_id?: string | null;
  location_id?: string | null;
  time_of_day?: string | null;
  description?: string | null;
  purpose?: string | null;
  visual_direction?: string | null;
  character_ids: string[];
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type Shot = {
  id: string;
  project_id: string;
  title?: string | null;
  scene_id?: string | null;
  number: number;
  description?: string | null;
  shot_size: string;
  camera_movement: string;
  lens?: string | null;
  duration_sec: number;
  lighting?: string | null;
  mood?: string | null;
  camera_position?: string | null;
  visual_prompt?: string | null;
  asset_id?: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type Asset = {
  id: string;
  project_id: string;
  type: string;
  storage_key: string;
  provider: string;
  mime_type?: string | null;
  url?: string | null;
  prompt?: string | null;
  width?: number | null;
  height?: number | null;
  duration_sec?: number | null;
  version: number;
  created_at: string;
};

export type TimelineClip = {
  id: string;
  track_id: string;
  asset_id?: string | null;
  shot_id?: string | null;
  label?: string | null;
  start_sec: number;
  end_sec: number;
  source_start_sec: number;
  source_end_sec?: number | null;
  volume: number;
  transform: Record<string, unknown>;
  effects: unknown[];
  transition_in?: string | null;
  transition_out?: string | null;
  sort_order: number;
};

export type TimelineTrack = {
  id: string;
  track_type: string;
  name: string;
  sort_order: number;
  muted: boolean;
  locked: boolean;
  clips: TimelineClip[];
};

export type Timeline = {
  id: string;
  project_id: string;
  name: string;
  duration_sec: number;
  fps: number;
  aspect_ratio: string;
  tracks: TimelineTrack[];
  created_at: string;
  updated_at: string;
};

export type Suggestion = {
  id: string;
  project_id: string;
  suggestion_type: string;
  title: string;
  body: string;
  payload: Record<string, unknown>;
  status: string;
  created_at: string;
  updated_at: string;
};

export type Publication = {
  id: string;
  project_id: string;
  platform: string;
  status: string;
  external_id?: string | null;
  url?: string | null;
  title?: string | null;
  description?: string | null;
  thumbnail_url?: string | null;
  hashtags: string[];
  error?: string | null;
  published_at?: string | null;
  created_at: string;
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
    cache: "no-store",
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Request failed (${res.status})`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

const post = <T>(path: string, body?: unknown) =>
  request<T>(path, { method: "POST", body: JSON.stringify(body ?? {}) });
const patch = <T>(path: string, body?: unknown) =>
  request<T>(path, { method: "PATCH", body: JSON.stringify(body ?? {}) });
const del = <T>(path: string) => request<T>(path, { method: "DELETE" });

export const api = {
  health: () => request<{ status: string; app: string; env: string; providers?: Record<string, string> }>("/health"),
  me: () => request<{ id: string; email: string; display_name?: string; credits: number }>("/me"),

  // Projects
  listProjects: () => request<Project[]>("/projects"),
  createProject: (body: Partial<Project> & { title: string }) => post<Project>("/projects", body),
  getProject: (id: string) => request<Project>(`/projects/${id}`),
  updateProject: (id: string, body: Partial<Project>) => patch<Project>(`/projects/${id}`, body),

  // Legacy artifact pipeline (idea -> outline -> screenplay -> shot list -> storyboard -> video -> export)
  listArtifacts: (id: string, type?: string) =>
    request<Artifact[]>(`/projects/${id}/artifacts${type ? `?type=${type}` : ""}`),
  approveArtifact: (projectId: string, artifactId: string) =>
    post<Artifact>(`/projects/${projectId}/artifacts/${artifactId}/approve`),
  generateOutline: (id: string, prompt?: string) => post<Artifact>(`/projects/${id}/generate/outline`, { prompt }),
  generateScreenplay: (id: string, prompt?: string) =>
    post<Artifact>(`/projects/${id}/generate/screenplay`, { prompt }),
  generateShotList: (id: string, prompt?: string) =>
    post<Artifact>(`/projects/${id}/generate/shot-list`, { prompt }),
  generateStoryboard: (id: string) => post<Job>(`/projects/${id}/generate/storyboard`),
  generateVideo: (id: string) => post<Job>(`/projects/${id}/generate/video`),
  createExport: (id: string, aspect_ratios: string[] = ["9:16", "16:9"]) =>
    post<Job>(`/projects/${id}/exports`, { aspect_ratios }),
  getJob: (jobId: string) => request<Job>(`/jobs/${jobId}`),
  ragIngest: (id: string, content: string, asset_type = "note") =>
    post<{ chunk_ids: string[]; chunk_count: number }>(`/projects/${id}/rag/ingest`, { content, asset_type }),

  // AI chat — routed through the orchestrator (/ai/chat), not the legacy /chat route,
  // because only the orchestrator runs tool calls and returns rich blocks (CHARACTER/SCENE/SHOT/...).
  chat: (id: string, message: string, confirm_expensive = false) =>
    post<ChatReply>(`/projects/${id}/ai/chat`, { message, confirm_expensive }),
  listMessages: (id: string) => request<ChatMessageOut[]>(`/projects/${id}/messages`),

  // Story bible
  getStory: (id: string) => request<Story>(`/projects/${id}/story`),
  updateStory: (id: string, body: Partial<Story>) => patch<Story>(`/projects/${id}/story`, body),
  createStoryBranch: (id: string, label: string, branch_name = "alt") =>
    post<StoryVersion>(`/projects/${id}/story/branches`, { label, branch_name }),
  listStoryVersions: (id: string) => request<StoryVersion[]>(`/projects/${id}/story/versions`),

  // Characters
  listCharacters: (id: string) => request<Character[]>(`/projects/${id}/characters`),
  createCharacter: (id: string, body: Partial<Character> & { name: string }) =>
    post<Character>(`/projects/${id}/characters`, body),
  updateCharacter: (id: string, characterId: string, body: Partial<Character>) =>
    patch<Character>(`/projects/${id}/characters/${characterId}`, body),

  // World
  listLocations: (id: string) => request<Location[]>(`/projects/${id}/locations`),
  createLocation: (id: string, body: Partial<Location> & { name: string }) =>
    post<Location>(`/projects/${id}/locations`, body),
  listWorldEntities: (id: string) => request<WorldEntity[]>(`/projects/${id}/world`),
  createWorldEntity: (id: string, body: Partial<WorldEntity> & { kind: string; name: string }) =>
    post<WorldEntity>(`/projects/${id}/world`, body),

  // Screenplay
  listEpisodes: (id: string) => request<Episode[]>(`/projects/${id}/episodes`),
  createEpisode: (id: string, body: Partial<Episode> & { title: string }) =>
    post<Episode>(`/projects/${id}/episodes`, body),
  listScenes: (id: string) => request<Scene[]>(`/projects/${id}/scenes`),
  createScene: (id: string, body: Partial<Scene>) => post<Scene>(`/projects/${id}/scenes`, body),
  listShots: (id: string, sceneId?: string) =>
    request<Shot[]>(`/projects/${id}/shots${sceneId ? `?scene_id=${sceneId}` : ""}`),
  createShot: (id: string, body: Partial<Shot>) => post<Shot>(`/projects/${id}/shots`, body),

  // Studio / Timeline
  getTimeline: (id: string) => request<Timeline>(`/projects/${id}/timeline`),
  addTimelineClip: (id: string, trackId: string, body: Partial<TimelineClip>) =>
    post<TimelineClip>(`/projects/${id}/timeline/tracks/${trackId}/clips`, body),
  updateTimelineClip: (id: string, clipId: string, body: Partial<TimelineClip>) =>
    patch<TimelineClip>(`/projects/${id}/timeline/clips/${clipId}`, body),
  deleteTimelineClip: (id: string, clipId: string) =>
    del<{ ok: boolean }>(`/projects/${id}/timeline/clips/${clipId}`),
  renderPreview: (id: string) =>
    post<{ timeline_id: string; render: Record<string, unknown> }>(`/projects/${id}/render/preview`),

  // Assets & direct generation
  listAssets: (id: string, type?: string) =>
    request<Asset[]>(`/projects/${id}/assets${type ? `?type=${type}` : ""}`),
  generateImage: (id: string, prompt: string, confirm = false) =>
    post<Asset>(`/projects/${id}/generate/image`, { prompt, confirm }),
  generateVoice: (id: string, text: string, voice = "default", confirm = false) =>
    post<Asset>(`/projects/${id}/generate/voice`, { text, voice, confirm }),
  generateMusic: (id: string, prompt: string, duration_sec = 30, confirm = false) =>
    post<Asset>(`/projects/${id}/generate/music`, { prompt, duration_sec, confirm }),

  // Suggestions
  listSuggestions: (id: string) => request<Suggestion[]>(`/projects/${id}/suggestions`),
  suggestionAction: (id: string, suggestionId: string, action: string) =>
    post<Suggestion>(`/projects/${id}/suggestions/${suggestionId}/action`, { action }),

  // Publishing
  listPublications: (id: string) => request<Publication[]>(`/projects/${id}/publications`),
  createPublication: (
    id: string,
    body: { platform: string; title: string; description?: string; hashtags?: string[]; asset_id?: string },
  ) => post<Publication>(`/projects/${id}/publications`, body),
  publishNow: (id: string, publicationId: string, media_uri: string) =>
    post<Publication>(`/projects/${id}/publications/${publicationId}/publish`, { media_uri }),
  socialClips: (id: string, count = 5) =>
    post<{ clips: Record<string, unknown>[] }>(`/projects/${id}/social/clips?count=${count}`),

  // Continuity
  listContinuity: (id: string) => request<{ events: Record<string, unknown>[] }>(`/projects/${id}/continuity`),
};
