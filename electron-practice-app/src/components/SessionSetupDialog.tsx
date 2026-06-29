import { useState } from "react";
import type { SessionConfig } from "../types";

interface Props {
  open: boolean;
  current: SessionConfig;
  onSave: (config: SessionConfig) => void;
  onClose: () => void;
}

type Page = "resume" | "jobDescription" | "aiModel" | "agentConfig";

const NAV: { id: Page; label: string }[] = [
  { id: "resume",        label: "Resume"          },
  { id: "jobDescription",label: "Job Description" },
  { id: "aiModel",       label: "AI Model"        },
  { id: "agentConfig",   label: "Agent Config"    },
];

const PROVIDERS = ["OpenAI", "Anthropic", "Groq", "Ollama (local)", "Custom"];
const DIFFICULTIES = ["Easy", "Medium", "Hard"];
const INTERVIEW_TYPES = ["Technical", "Behavioral", "System Design", "Mixed"];
const FOCUS_OPTIONS = ["Data Structures", "Algorithms", "System Design", "Python", "SQL", "Concurrency", "APIs", "Cloud"];

export default function SessionSetupDialog({ open, current, onSave, onClose }: Props) {
  const [page, setPage] = useState<Page>("resume");
  const [cfg, setCfg] = useState<SessionConfig>({ ...current });
  const [showKey, setShowKey] = useState(false);

  if (!open) return null;

  const set = <K extends keyof SessionConfig>(key: K, val: SessionConfig[K]) =>
    setCfg((prev) => ({ ...prev, [key]: val }));

  const toggleFocus = (area: string) =>
    set("focusAreas", cfg.focusAreas.includes(area)
      ? cfg.focusAreas.filter((a) => a !== area)
      : [...cfg.focusAreas, area]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      <div className="flex h-[560px] w-[680px] flex-col overflow-hidden rounded-xl border border-border bg-card shadow-2xl">

        {/* header */}
        <div className="flex h-[50px] shrink-0 items-center justify-between border-b border-border bg-bg-slate px-4">
          <span className="text-sm font-medium text-text-primary">Session Setup</span>
          <button
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-md text-text-muted hover:bg-button hover:text-text-primary"
          >
            ✕
          </button>
        </div>

        {/* body: sidebar + content */}
        <div className="flex flex-1 overflow-hidden">

          {/* sidebar */}
          <div className="flex w-[160px] shrink-0 flex-col border-r border-border bg-bg-slate pt-2">
            {NAV.map((n) => (
              <button
                key={n.id}
                onClick={() => setPage(n.id)}
                className={`px-4 py-2.5 text-left text-[13px] transition-colors ${
                  page === n.id
                    ? "border-l-[3px] border-indigo bg-card pl-[13px] text-indigo"
                    : "text-text-muted hover:bg-button hover:text-text-secondary"
                }`}
              >
                {n.label}
              </button>
            ))}
          </div>

          {/* page content */}
          <div className="flex-1 overflow-y-auto p-5">

            {page === "resume" && (
              <div className="flex flex-col gap-3">
                <p className="text-xs text-text-muted">Paste your resume so the AI agent can personalise questions to your experience.</p>
                <textarea
                  className="h-[360px] w-full resize-none rounded-md border border-border-soft bg-bg p-3 font-mono text-xs text-text-primary outline-none focus:border-indigo"
                  placeholder="Paste resume text here…"
                  value={cfg.resume}
                  onChange={(e) => set("resume", e.target.value)}
                />
              </div>
            )}

            {page === "jobDescription" && (
              <div className="flex flex-col gap-3">
                <p className="text-xs text-text-muted">Paste the job description so questions are relevant to the role.</p>
                <textarea
                  className="h-[360px] w-full resize-none rounded-md border border-border-soft bg-bg p-3 text-xs text-text-primary outline-none focus:border-indigo"
                  placeholder="Paste job description here…"
                  value={cfg.jobDescription}
                  onChange={(e) => set("jobDescription", e.target.value)}
                />
              </div>
            )}

            {page === "aiModel" && (
              <div className="flex flex-col gap-4">
                <p className="text-xs text-text-muted">Configure the AI model used to generate questions and evaluate answers.</p>

                <Field label="Provider">
                  <select
                    className="w-full rounded-md border border-border-soft bg-bg px-3 py-2 text-xs text-text-primary outline-none focus:border-indigo"
                    value={cfg.aiProvider}
                    onChange={(e) => set("aiProvider", e.target.value)}
                  >
                    {PROVIDERS.map((p) => <option key={p}>{p}</option>)}
                  </select>
                </Field>

                <Field label="Model ID">
                  <input
                    className="w-full rounded-md border border-border-soft bg-bg px-3 py-2 text-xs text-text-primary outline-none focus:border-indigo"
                    placeholder="e.g. gpt-4o, claude-sonnet-4-6"
                    value={cfg.aiModelId}
                    onChange={(e) => set("aiModelId", e.target.value)}
                  />
                </Field>

                <Field label="API Key">
                  <div className="relative">
                    <input
                      type={showKey ? "text" : "password"}
                      className="w-full rounded-md border border-border-soft bg-bg px-3 py-2 pr-9 text-xs text-text-primary outline-none focus:border-indigo"
                      placeholder="sk-…"
                      value={cfg.aiApiKey}
                      onChange={(e) => set("aiApiKey", e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowKey((v) => !v)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-text-muted hover:text-text-primary"
                    >
                      {showKey ? "HIDE" : "SHOW"}
                    </button>
                  </div>
                  <p className="text-[10px] text-text-locked">Held in memory only — never written to disk.</p>
                </Field>

                <Field label="Base URL (optional)">
                  <input
                    className="w-full rounded-md border border-border-soft bg-bg px-3 py-2 text-xs text-text-primary outline-none focus:border-indigo"
                    placeholder="https://api.openai.com/v1"
                    value={cfg.aiBaseUrl}
                    onChange={(e) => set("aiBaseUrl", e.target.value)}
                  />
                </Field>
              </div>
            )}

            {page === "agentConfig" && (
              <div className="flex flex-col gap-4">
                <p className="text-xs text-text-muted">Tune the interview agent behaviour.</p>

                <Field label="Difficulty">
                  <select
                    className="w-full rounded-md border border-border-soft bg-bg px-3 py-2 text-xs text-text-primary outline-none focus:border-indigo"
                    value={cfg.difficulty}
                    onChange={(e) => set("difficulty", e.target.value)}
                  >
                    {DIFFICULTIES.map((d) => <option key={d}>{d}</option>)}
                  </select>
                </Field>

                <Field label="Interview Type">
                  <select
                    className="w-full rounded-md border border-border-soft bg-bg px-3 py-2 text-xs text-text-primary outline-none focus:border-indigo"
                    value={cfg.interviewType}
                    onChange={(e) => set("interviewType", e.target.value)}
                  >
                    {INTERVIEW_TYPES.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </Field>

                <Field label="Max Hints per Question">
                  <input
                    type="number"
                    min={0}
                    max={5}
                    className="w-24 rounded-md border border-border-soft bg-bg px-3 py-2 text-xs text-text-primary outline-none focus:border-indigo"
                    value={cfg.maxHints}
                    onChange={(e) => set("maxHints", Number(e.target.value))}
                  />
                </Field>

                <Field label="Focus Areas">
                  <div className="flex flex-wrap gap-2">
                    {FOCUS_OPTIONS.map((area) => {
                      const on = cfg.focusAreas.includes(area);
                      return (
                        <button
                          key={area}
                          type="button"
                          onClick={() => toggleFocus(area)}
                          className={`rounded-md border px-2.5 py-1 text-xs transition-colors ${
                            on
                              ? "border-indigo bg-indigo/10 text-indigo"
                              : "border-border-soft bg-bg text-text-muted hover:border-indigo/50 hover:text-text-secondary"
                          }`}
                        >
                          {area}
                        </button>
                      );
                    })}
                  </div>
                </Field>
              </div>
            )}
          </div>
        </div>

        {/* footer */}
        <div className="flex h-[56px] shrink-0 items-center justify-end gap-2 border-t border-border px-4">
          <button
            onClick={onClose}
            className="rounded-md border border-border-soft px-4 py-1.5 text-xs text-text-muted hover:bg-button hover:text-text-primary"
          >
            Cancel
          </button>
          <button
            onClick={() => { onSave(cfg); onClose(); }}
            className="rounded-md bg-indigo px-4 py-1.5 text-xs font-medium text-indigo-light hover:bg-[#5457e0]"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[11px] tracking-wide text-text-muted">{label.toUpperCase()}</label>
      {children}
    </div>
  );
}
