"use client";
import { track } from "@/lib/analytics/client";
import { useEffect, useRef, useState } from "react";
import type { CardTemplate } from "@/lib/templates/schema";
import type { CardEngine, CanvasIssue } from "@/lib/editor/engine";
import type { EditorStore } from "@/lib/editor/store";

interface Props {
  template: CardTemplate;
  store: EditorStore;
  onReady: (engine: CardEngine | null) => void;
  onIssues: (issues: CanvasIssue[]) => void;
}

export function CardCanvas({ template, store, onReady, onIssues }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let cancelled = false;
    let engine: CardEngine | undefined;
    let observer: ResizeObserver | undefined;
    let unsubscribe: (() => void) | undefined;
    const container = host.current!;
    const mount = document.createElement("div");
    mount.className = "canvas-mount";
    container.append(mount);
    async function start() {
      try {
        const { CardEngine } = await import("@/lib/editor/engine");
        if (cancelled) return;
        const canvas = document.createElement("canvas");
        canvas.setAttribute(
          "aria-label",
          `${template.name} editable card. Use the labeled controls to edit all card elements.`,
        );
        mount.append(canvas);
        engine = new CardEngine(canvas, template, {
          onSelect: (id) => store.getState().select(id),
          onEdit: (id, patch, group) =>
            store
              .getState()
              .update(
                id,
                engine!.normalizePatch(id, patch, store.getState().draft),
                group,
              ),
          onIssues: (issues) => {
            if (!cancelled) onIssues(issues);
          },
        });
        engine.canvas.upperCanvasEl.setAttribute(
          "aria-label",
          "Interactive greeting card. Use the personalization controls for keyboard editing, resizing, and positioning.",
        );
        let lastSize = 0;
        const resize = () => {
          const size = Math.max(1, container.clientWidth);
          if (size !== lastSize) {
            lastSize = size;
            engine?.resize(size);
          }
        };
        observer = new ResizeObserver(resize);
        observer.observe(container);
        resize();
        await engine.initialize();
        if (cancelled) return;
        await engine.render(store.getState().draft);
        engine.select(store.getState().selectedId);
        if (cancelled) return;
        unsubscribe = store.subscribe((state, previous) => {
          if (state.draft !== previous.draft)
            void engine!.render(state.draft).catch((cause: unknown) => {
              if (!cancelled) {
                track("render_error", template.id);
                onReady(null);
              }
              if (!cancelled)
                setError(
                  cause instanceof Error
                    ? cause.message
                    : "The card could not be rendered.",
                );
            });
          if (state.selectedId !== previous.selectedId)
            engine!.select(state.selectedId);
        });
        onReady(engine);
        setLoading(false);
      } catch (cause) {
        if (!cancelled) {
          track("render_error", template.id);
          setError(
            cause instanceof Error
              ? cause.message
              : "The card could not load. Refresh to try again.",
          );
          setLoading(false);
        }
      }
    }
    void start();
    return () => {
      cancelled = true;
      unsubscribe?.();
      observer?.disconnect();
      onReady(null);
      if (engine)
        void engine
          .dispose()
          .catch(() => undefined)
          .finally(() => mount.remove());
      else mount.remove();
    };
  }, [template, store, onReady, onIssues]);
  return (
    <div className="canvas-stage" data-testid="card-stage" aria-busy={loading}>
      <div ref={host} className="canvas-host" />
      {loading && (
        <div className="canvas-loading" role="status">
          <span className="spinner" />
          Preparing your card…
        </div>
      )}
      {error && (
        <div className="canvas-loading" role="alert">
          {error}
          <button className="button" onClick={() => window.location.reload()}>
            Reload editor
          </button>
        </div>
      )}
    </div>
  );
}
