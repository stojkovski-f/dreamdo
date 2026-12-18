"use client";

import { createIdea, updateIdea } from "@/app/ideas/actions";
import {
  IDEA_PLACEHOLDER,
  IDEA_TITLE_DEFAULT,
  ideaPreviewText,
  isIdeaPlaceholder,
  isIdeaTitleDefault,
  normalizeIdeaTitle,
} from "@/lib/idea-placeholder";
import { useSpeechToText } from "@/hooks/use-speech-to-text";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useTransition,
} from "react";

function MicIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 20 20"
      fill="currentColor"
      className={className}
    >
      <path d="M10 12.5a2.5 2.5 0 0 0 2.5-2.5V5a2.5 2.5 0 1 0-5 0v5a2.5 2.5 0 0 0 2.5 2.5Z" />
      <path d="M5.5 9.5a.75.75 0 0 0-1.5 0A5.75 5.75 0 0 0 10 15.25h.5a5.75 5.75 0 0 0 5.5-5.75.75.75 0 0 0-1.5 0A4.25 4.25 0 0 1 10.5 13.75h-.5A4.25 4.25 0 0 1 5.5 9.5Z" />
      <path d="M9.25 16.5h1.5a.75.75 0 0 1 .75.75V18a.75.75 0 0 1-.75.75h-1.5a.75.75 0 0 1-.75-.75v-.75a.75.75 0 0 1 .75-.75Z" />
    </svg>
  );
}

export type IdeaListItem = {
  id: string;
  title: string;
  body: string;
  createdAt: string;
};

export function IdeasBoard({
  ideas,
  autoCreateNew = false,
}: {
  ideas: IdeaListItem[];
  autoCreateNew?: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const autoCreateStarted = useRef(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [titleDraft, setTitleDraft] = useState("");
  const [draft, setDraft] = useState("");
  const [originalTitle, setOriginalTitle] = useState("");
  const [originalBody, setOriginalBody] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const appendSpeechToDraft = useCallback((phrase: string) => {
    setDraft((prev) => {
      const base = isIdeaPlaceholder(prev) ? "" : prev;
      const separator =
        base.length === 0 || /\s$/.test(base) || /^[.,!?;:]/.test(phrase)
          ? ""
          : " ";
      return `${base}${separator}${phrase}`;
    });
  }, []);

  const {
    isSupported: speechSupported,
    isListening: speechListening,
    error: speechError,
    stop: stopSpeech,
    toggle: toggleSpeech,
  } = useSpeechToText(appendSpeechToDraft);

  const closeEditor = useCallback(() => {
    stopSpeech();
    const id = expandedId;
    const text = draft;
    const title = titleDraft;
    setExpandedId(null);
    if (!id) return;

    const normalizedBody = text.trim() || IDEA_PLACEHOLDER;
    const normalizedTitle = normalizeIdeaTitle(title);
    if (
      normalizedBody !== originalBody ||
      normalizedTitle !== normalizeIdeaTitle(originalTitle)
    ) {
      startTransition(async () => {
        await updateIdea(id, {
          title: normalizedTitle,
          body: normalizedBody,
        });
        router.refresh();
      });
    }
  }, [draft, expandedId, originalBody, originalTitle, router, stopSpeech, titleDraft]);

  useEffect(() => {
    if (!expandedId) stopSpeech();
  }, [expandedId, stopSpeech]);

  useEffect(() => {
    if (!expandedId) {
      document.body.style.overflow = "";
      return;
    }
    document.body.style.overflow = "hidden";
    const frame = requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (!el) return;
      el.focus();
      if (isIdeaPlaceholder(draft)) el.select();
    });
    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = "";
    };
  }, [expandedId, draft]);

  useEffect(() => {
    if (!expandedId) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") closeEditor();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [expandedId, closeEditor]);

  function openIdea(idea: IdeaListItem) {
    setExpandedId(idea.id);
    setTitleDraft(idea.title);
    setDraft(idea.body);
    setOriginalTitle(idea.title);
    setOriginalBody(idea.body);
  }

  const handleNewIdea = useCallback(() => {
    startTransition(async () => {
      const id = await createIdea();
      setExpandedId(id);
      setTitleDraft(IDEA_TITLE_DEFAULT);
      setDraft(IDEA_PLACEHOLDER);
      setOriginalTitle(IDEA_TITLE_DEFAULT);
      setOriginalBody(IDEA_PLACEHOLDER);
      router.refresh();
    });
  }, [router]);

  useEffect(() => {
    if (!autoCreateNew || autoCreateStarted.current) return;
    autoCreateStarted.current = true;
    router.replace("/ideas");
    handleNewIdea();
  }, [autoCreateNew, handleNewIdea, router]);

  return (
    <>
      <div className="mt-4 flex justify-end">
        <button
          type="button"
          disabled={pending}
          onClick={handleNewIdea}
          className="rounded-md border border-black/15 px-3 py-1.5 text-sm font-medium hover:bg-black/5 disabled:opacity-50 dark:border-white/15 dark:hover:bg-white/10"
        >
          new idea
        </button>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {ideas.map((idea) => {
          const bodyPreview = ideaPreviewText(idea.body);
          const bodyPlaceholder = isIdeaPlaceholder(idea.body);
          return (
            <button
              key={idea.id}
              type="button"
              onClick={() => openIdea(idea)}
              className="aspect-square overflow-hidden rounded-lg border border-black/15 bg-white p-0 text-left transition hover:border-black/30 hover:shadow-sm dark:border-white/15 dark:bg-zinc-900 dark:hover:border-white/30"
            >
              <div className="flex h-full w-full flex-col items-start p-4">
                <div className="w-full shrink-0">
                  <span
                    className={`line-clamp-2 w-full text-sm font-semibold leading-snug ${
                      isIdeaTitleDefault(idea.title)
                        ? "text-zinc-400 dark:text-zinc-500"
                        : "text-foreground"
                    }`}
                  >
                    {idea.title}
                  </span>
                  <span className="mt-1 block text-xs tabular-nums text-zinc-400 dark:text-zinc-500">
                    {idea.createdAt}
                  </span>
                </div>
                <p
                  className={`mt-2.5 min-h-0 w-full flex-1 overflow-hidden text-xs leading-relaxed ${
                    bodyPlaceholder
                      ? "text-zinc-400 dark:text-zinc-500"
                      : "text-zinc-600 dark:text-zinc-400"
                  } line-clamp-[6]`}
                >
                  {bodyPreview}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {expandedId ? (
        <div className="fixed inset-0 z-50 flex md:items-center md:justify-center">
          <button
            type="button"
            className="absolute inset-0 hidden bg-black/35 dark:bg-black/50 md:block"
            aria-label="Close idea"
            onClick={closeEditor}
          />
          <button
            type="button"
            className="w-3 shrink-0 md:hidden"
            aria-label="Close idea"
            onClick={closeEditor}
          />
          <div className="relative flex h-full min-w-0 flex-1 flex-col rounded-l-2xl border-l border-black/10 bg-white shadow-lg dark:border-white/10 dark:bg-zinc-950 md:h-[min(85vh,52rem)] md:w-[80%] md:max-w-6xl md:flex-none md:rounded-xl md:border md:shadow-xl">
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-black/10 px-4 py-3 dark:border-white/10 md:px-6">
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <span className="shrink-0 text-sm font-medium text-zinc-500">
                  Idea
                </span>
                <input
                  type="text"
                  value={titleDraft}
                  onChange={(event) => setTitleDraft(event.target.value)}
                  onFocus={() => {
                    if (isIdeaTitleDefault(titleDraft)) setTitleDraft("");
                  }}
                  onBlur={() => {
                    if (!titleDraft.trim()) setTitleDraft(IDEA_TITLE_DEFAULT);
                  }}
                  className={`min-w-0 flex-1 border-0 bg-transparent text-sm font-semibold tracking-tight outline-none ${
                    isIdeaTitleDefault(titleDraft)
                      ? "text-zinc-400 dark:text-zinc-500"
                      : "text-foreground"
                  }`}
                  aria-label="Idea title"
                />
              </div>
              <div className="flex shrink-0 items-center gap-1">
                {speechSupported ? (
                  <div className="flex items-center gap-1">
                    <span
                      className={`text-xs ${
                        speechListening
                          ? "text-red-600 dark:text-red-400"
                          : "text-zinc-500"
                      }`}
                    >
                      {speechListening ? "recording" : "dictate"}
                    </span>
                    <button
                      type="button"
                      onClick={toggleSpeech}
                      aria-pressed={speechListening}
                      aria-label={
                        speechListening
                          ? "Stop dictation"
                          : "Dictate note with microphone"
                      }
                      className={`inline-flex size-9 items-center justify-center rounded-md ${
                        speechListening
                          ? "bg-red-500/15 text-red-600 dark:text-red-400"
                          : "text-zinc-500 hover:bg-black/5 hover:text-foreground dark:hover:bg-white/10"
                      }`}
                    >
                      <MicIcon className="size-5" />
                    </button>
                  </div>
                ) : null}
                <button
                  type="button"
                  onClick={closeEditor}
                  className="rounded-md px-3 py-1.5 text-sm text-zinc-500 hover:bg-black/5 hover:text-foreground dark:hover:bg-white/10"
                >
                  Done
                </button>
              </div>
            </div>
            {speechError ? (
              <p className="shrink-0 px-4 text-xs text-red-600 dark:text-red-400 md:px-6">
                Could not use the microphone ({speechError}). Try Chrome or
                Safari, or check permissions.
              </p>
            ) : null}
            {speechListening ? (
              <p className="shrink-0 px-4 text-xs text-zinc-500 md:px-6">
                Listening… tap the mic again to stop.
              </p>
            ) : null}
            <textarea
              ref={textareaRef}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onFocus={(event) => {
                if (isIdeaPlaceholder(event.target.value)) {
                  event.target.select();
                }
              }}
              placeholder={IDEA_PLACEHOLDER}
              className="min-h-0 flex-1 resize-none border-0 bg-transparent px-4 py-4 text-base leading-relaxed text-foreground outline-none md:px-8 md:py-6"
              aria-label="Idea note"
            />
          </div>
        </div>
      ) : null}
    </>
  );
}