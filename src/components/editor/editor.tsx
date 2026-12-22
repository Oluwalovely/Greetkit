"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import Link from "next/link";
import Image from "next/image";
import { useStore } from "zustand";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Download,
  Eye,
  ImagePlus,
  Layers,
  Maximize,
  Move,
  Palette,
  Pencil,
  Redo2,
  Save,
  Undo2,
  X,
} from "lucide-react";
import { track } from "@/lib/analytics/client";
import { Brand } from "@/components/brand";
import type { CardDraft, CardTemplate } from "@/lib/templates/schema";
import { createEditorStore, type EditorStore } from "@/lib/editor/store";
import { clearDrafts, loadDraft, saveDraft } from "@/lib/editor/drafts";
import { prepareSwitch, takeSwitch } from "@/lib/editor/template-switch";
import { DraftWriter } from "@/lib/editor/draft-writer";
import { previewSource } from "@/lib/templates/preview";
import type { CardEngine, CanvasIssue } from "@/lib/editor/engine";
import { CardCanvas } from "./card-canvas";
import { ZoomablePreview } from "./zoomable-preview";
import {
  EditorControls,
  TextStyleControls,
  type ControlTab,
} from "./editor-controls";

type EditorProps = {
  template: CardTemplate;
  alternatives: Pick<CardTemplate, "id" | "name">[];
};

export function Editor({ template, alternatives }: EditorProps) {
  // Fetch the artwork while the browser restores the draft and loads Fabric.
  preload(template.background.src, { as: "image", fetchPriority: "high" });
  const [session, setSession] = useState<{
    store: EditorStore;
    warning: string;
    incoming?: CardDraft;
  }>();
  const switchDialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (session?.incoming) switchDialog.current?.showModal();
  }, [session]);
  useEffect(() => {
    let cancelled = false;
    async function restore() {
      let initial: CardDraft | undefined;
      let warning = "";
      try {
        initial = await loadDraft(template);
      } catch (cause) {
        warning =
          cause instanceof Error
            ? cause.message
            : "Your draft could not be restored. A fresh card has been opened.";
      }
      if (cancelled) return;
      const store = createEditorStore(template, initial);
      const transfer = takeSwitch(store.getState().draft, template);
      if (transfer && !transfer.conflict) {
        store.getState().commit(transfer.draft);
      }
      setSession({
        store,
        warning,
        incoming: transfer?.conflict ? transfer.draft : undefined,
      });
    }
    void restore();
    return () => {
      cancelled = true;
    };
  }, [template]);
  if (!session)
    return (
      <main
        id="main-content"
        tabIndex={-1}
        className="page-loading"
        aria-busy="true"
      >
        <span className="spinner" />
        <span role="status">Opening your workspace…</span>
      </main>
    );
  return (
    <>
      <EditorSession
        template={template}
        alternatives={alternatives}
        store={session.store}
        initialWarning={session.warning}
      />
      {session.incoming && (
        <dialog
          ref={switchDialog}
          className="export-dialog switch-dialog"
          aria-labelledby="switch-title"
          aria-describedby="switch-description"
          onClose={() => setSession({ ...session, incoming: undefined })}
        >
          <div className="dialog-heading">
            <h2 id="switch-title">Which details should we use?</h2>
            <button
              className="icon-button"
              aria-label="Close and keep saved draft"
              onClick={() => switchDialog.current?.close()}
            >
              <X size={21} />
            </button>
          </div>
          <p id="switch-description">
            You have a saved draft for {template.name}. You can keep it or
            update it with the text and logo from your previous card.
          </p>
          <div className="switch-actions">
            <button className="button" onClick={() => switchDialog.current?.close()}>
              Keep saved draft
            </button>
            <button
              className="button primary"
              onClick={() => {
                if (session.incoming) session.store.getState().commit(session.incoming);
                switchDialog.current?.close();
              }}
            >
              Use previous details
            </button>
          </div>
        </dialog>
      )}
    </>
  );
}

function EditorSession({
  template,
  alternatives,
  store,
  initialWarning,
}: EditorProps & {
  store: EditorStore;
  initialWarning: string;
}) {
  const [tab, setTab] = useState<ControlTab>("content");
  const [issues, setIssues] = useState<CanvasIssue[]>([]);
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState("Draft on this device");
  const [warning, setWarning] = useState(initialWarning);
  const [exporting, setExporting] = useState(false);
  const [format, setFormat] = useState<"png" | "jpeg">("png");
  const [download, setDownload] = useState<{
    url: string;
    filename: string;
    format: "png" | "jpeg";
  }>();
  const [preview, setPreview] = useState("");
  const engine = useRef<CardEngine | null>(null);
  const livePreview = useRef<HTMLCanvasElement>(null);
  const exportDialog = useRef<HTMLDialogElement>(null);
  const previewDialog = useRef<HTMLDialogElement>(null);
  const previewTrigger = useRef<HTMLElement | null>(null);
  const previewScroll = useRef({ x: 0, y: 0 });
  const writer = useRef<DraftWriter | null>(null);
  const initializedStore = useRef<EditorStore | null>(null);
  const urls = useRef<{ preview?: string; download?: string }>({});
  const panel = useRef<HTMLDivElement>(null);
  const defaultName = useStore(store, (state) => {
    const name = state.draft.elements.find((item) => item.id === "business-name");
    return name?.type === "text" && name.text.trim() === "YOUR BUSINESS";
  });
  function editBusinessName() {
    exportDialog.current?.close();
    setTab("content");
    requestAnimationFrame(() => {
      const input = panel.current?.querySelector<HTMLInputElement>('input[aria-label="Business name"]');
      input?.focus({ preventScroll: true });
      input?.select();
      input?.scrollIntoView({ block: "center", behavior: "instant" });
    });
  }
  const past = useStore(store, (state) => state.past.length);
  const future = useStore(store, (state) => state.future.length);
  const onReady = useCallback((value: CardEngine | null) => {
    engine.current = value;
    setReady(Boolean(value));
  }, []);
  const onIssues = useCallback((value: CanvasIssue[]) => setIssues(value), []);

  useEffect(() => {
    const source = engine.current;
    const target = livePreview.current;
    if (!ready || !source || !target) return;
    const context = target.getContext("2d");
    const mobile = window.matchMedia("(max-width: 760px)");
    let drawing = false;
    const draw = () => {
      if (!mobile.matches || !context || drawing) return;
      // Use the export renderer at miniature resolution, without selection UI.
      // Its render event is synchronous; guard it to avoid recursive snapshots.
      drawing = true;
      try {
        const snapshot = source.canvas.toCanvasElement(
          target.width / template.width,
        );
        context.clearRect(0, 0, target.width, target.height);
        context.drawImage(snapshot, 0, 0, target.width, target.height);
      } finally {
        drawing = false;
      }
    };
    const unsubscribe = source.canvas.on("after:render", draw);
    mobile.addEventListener("change", draw);
    draw();
    return () => {
      unsubscribe();
      mobile.removeEventListener("change", draw);
    };
  }, [ready, template.width]);

  const persist = useCallback((draft: CardDraft) => {
    writer.current?.schedule(draft);
    return writer.current?.flush() ?? Promise.resolve();
  }, []);

  useEffect(() => {
    let active = true;
    const queue = new DraftWriter(saveDraft, (state, cause) => {
      if (!active) return;
      setStatus(
        state === "saving"
          ? "Saving on this device…"
          : state === "saved"
            ? "Saved on this device"
            : "Draft not saved",
      );
      if (state === "error")
        setWarning(
          cause instanceof Error
            ? cause.message
            : "Your draft could not be saved. Download your card before leaving.",
        );
    });
    writer.current = queue;
    // A template transfer is undoable and should survive a reload.
    // Only the active subscription should own the initial save. React may
    // clean up and replay this effect before the first write completes.
    queueMicrotask(() => {
      if (!active || initializedStore.current === store) return;
      initializedStore.current = store;
      if (store.getState().past.length) {
        queue.schedule(store.getState().draft);
        void queue.flush();
      }
    });
    let edited = false;
    const unsubscribe = store.subscribe((state, previous) => {
      if (state.draft !== previous.draft) {
        queue.schedule(state.draft);
        if (!edited) {
          edited = true;
          track("edit", template.id);
        }
      }
    });
    const flush = () => {
      void queue.flush();
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") flush();
    };
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      active = false;
      unsubscribe();
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onVisibility);
      flush();
    };
  }, [store, template.id]);

  function switchDesign(target?: string) {
    void writer.current?.flush();
    prepareSwitch(template, store.getState().draft, target);
  }

  async function clearSavedDrafts() {
    if (
      !window.confirm(
        "Delete all saved GreetKit drafts in this browser? The open card stays available in this tab. New edits will save again. Close other GreetKit tabs to prevent them saving new drafts.",
      )
    )
      return;
    await writer.current?.flush();
    try {
      await clearDrafts();
      setStatus("Saved drafts cleared");
      setWarning("");
    } catch (cause) {
      setWarning(
        cause instanceof Error
          ? cause.message
          : "Saved drafts could not be cleared.",
      );
    }
  }
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "z")
        return;
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement
      )
        return;
      event.preventDefault();
      if (event.shiftKey) store.getState().redo();
      else store.getState().undo();
    };
    window.addEventListener("keydown", handler);
    const objectUrls = urls.current;
    return () => {
      window.removeEventListener("keydown", handler);
      Object.values(objectUrls).forEach((url) => {
        if (url) URL.revokeObjectURL(url);
      });
    };
  }, [store]);

  useEffect(() => {
    const dialog = previewDialog.current;
    if (preview && dialog && !dialog.open) {
      dialog.showModal();
      dialog.scrollTop = 0;
    }
  }, [preview]);

  async function exportCard(isPreview = false, opener?: HTMLElement) {
    if (!engine.current) return;
    if (isPreview) {
      previewScroll.current = { x: window.scrollX, y: window.scrollY };
      previewTrigger.current =
        opener ??
        (document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null);
    }
    setExporting(true);
    try {
      const blob = await engine.current.export(isPreview ? "png" : format);
      const url = URL.createObjectURL(blob);
      const kind = isPreview ? "preview" : "download";
      const previousUrl = urls.current[kind];
      if (previousUrl) URL.revokeObjectURL(previousUrl);
      urls.current[kind] = url;
      if (isPreview) {
        setPreview(url);
      } else {
        const filename = `greetkit-${template.id}-1080x1080.${format === "jpeg" ? "jpg" : "png"}`;
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = filename;
        document.body.append(anchor);
        anchor.click();
        anchor.remove();
        track(format, template.id);
        setDownload({ url, filename, format });
        exportDialog.current?.close();
      }
    } catch (cause) {
      track(isPreview ? "preview_error" : "export_error", template.id);
      setWarning(
        cause instanceof Error
          ? cause.message
          : "The image could not be exported. Try again.",
      );
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="editor-app">
      <header className="editor-header">
        <Brand />
        <span className="editor-divider" />
        <div className="editor-title">
          <span>Card editor</span>
          <h1>{template.name}</h1>
        </div>
        <span className="save-status" role="status">
          <Check size={14} />
          {status}
        </span>
        <div className="editor-actions">
          <button
            className="button save-button"
            onClick={() => void persist(store.getState().draft)}
          >
            <Save size={17} />
            <span>Save draft</span>
          </button>
          <button
            className="button"
            disabled={!ready || exporting || issues.length > 0}
            onClick={(event) => void exportCard(true, event.currentTarget)}
          >
            <Eye size={17} />
            <span>Preview</span>
          </button>
          <button
            className="button primary"
            disabled={!ready || exporting}
            onClick={() => exportDialog.current?.showModal()}
          >
            <Download size={17} />
            <span>Export</span>
            <ChevronDown size={15} />
          </button>
        </div>
      </header>
      {warning && (
        <div className="warning-banner" role="alert">
          <span>{warning}</span>
          <button
            className="icon-button"
            aria-label="Dismiss notification"
            onClick={() => setWarning("")}
          >
            <X size={17} />
          </button>
        </div>
      )}
      <main id="main-content" tabIndex={-1} className="editor-layout">
        <aside className="design-sidebar">
          <Link
            href="/templates"
            className="back-to-templates"
            onNavigate={() => switchDesign()}
          >
            <ArrowLeft size={16} />
            Templates
          </Link>
          <p className="sidebar-caption">Choose your design</p>
          <div className="editor-template-list">
            {[template, ...alternatives].map((item) => (
              <Link
                key={item.id}
                onNavigate={() => switchDesign(item.id)}
                prefetch={false}
                href={`/editor/${item.id}`}
                aria-label={`Switch to ${item.name}`}
                aria-current={item.id === template.id ? "page" : undefined}
              >
                <div>
                  <Image
                    src={previewSource(item)}
                    alt={item.name}
                    width={160}
                    height={160}
                    sizes="(max-width: 1000px) 44px, 180px"
                  />
                  {item.id === template.id && (
                    <span className="template-selected">
                      <Check size={14} />
                    </span>
                  )}
                </div>
                <span>{item.name}</span>
              </Link>
            ))}
          </div>
          <Link
            className="button browse-button"
            href="/templates"
            onNavigate={() => switchDesign()}
          >
            <Layers size={16} />
            Browse all
          </Link>
        </aside>
        <section
          className="editor-workspace"
          aria-label="Card canvas workspace"
        >
          <div className="canvas-toolbar">
            <div className="history-tools">
              <button
                className="icon-button"
                aria-label="Undo"
                title="Undo (Ctrl/⌘ Z)"
                disabled={!past}
                onClick={() => store.getState().undo()}
              >
                <Undo2 size={19} />
              </button>
              <button
                className="icon-button"
                aria-label="Redo"
                title="Redo (Ctrl/⌘ Shift Z)"
                disabled={!future}
                onClick={() => store.getState().redo()}
              >
                <Redo2 size={19} />
              </button>
            </div>
            <div className="toolbar-style">
              <TextStyleControls store={store} compact />
            </div>
          </div>
          <div className="canvas-area">
            <CardCanvas
              template={template}
              store={store}
              onReady={onReady}
              onIssues={onIssues}
            />
          </div>
          <div className="canvas-footer">
            <span>
              <Maximize size={15} />
              Fit to screen
            </span>
            <span>
              1080 × 1080 px <span className="square-label">· Square</span>
            </span>
          </div>
          <p className="canvas-tip">
            Click an element to select · Drag to move · Use corners to resize
          </p>
          {issues.length > 0 && (
            <div className="canvas-issues" role="alert">
              <strong>A little adjustment needed</strong>
              {issues.map((issue, index) => (
                <button
                  key={`${issue.id}-${index}`}
                  onClick={() => {
                    store.getState().select(issue.id);
                    setTab("position");
                  }}
                >
                  {issue.message}
                </button>
              ))}
            </div>
          )}
        </section>
        <aside className="editor-panel" aria-label="Personalization controls">
          <div className="editor-controls-header">
            <div className="mobile-preview-action">
              <button
                className="mobile-live-preview-trigger"
                aria-label="Open full-size card preview"
                title="Open full-size card preview"
                disabled={!ready || exporting || issues.length > 0}
                onClick={(event) => void exportCard(true, event.currentTarget)}
              >
                <canvas
                  ref={livePreview}
                  width={480}
                  height={480}
                  className="mobile-live-preview"
                  aria-hidden="true"
                />
              </button>
              <button
                className="button"
                disabled={!ready || exporting || issues.length > 0}
                onClick={(event) => void exportCard(true, event.currentTarget)}
              >
                <Eye size={17} />
                Preview card
              </button>
            </div>
            <div
              className="control-tabs"
              role="tablist"
              aria-label="Card controls"
            >
              {(
                [
                  { id: "content", label: "Content", icon: Pencil },
                  { id: "style", label: "Style", icon: Palette },
                  { id: "position", label: "Position", icon: Move },
                  { id: "logo", label: "Logo", icon: ImagePlus },
                ] as const
              ).map(({ id, label, icon: Icon }, index) => (
                <button
                  id={`tab-${id}`}
                  key={id}
                  role="tab"
                  aria-selected={tab === id}
                  aria-controls="editor-control-panel"
                  tabIndex={tab === id ? 0 : -1}
                  onClick={() => setTab(id)}
                  onKeyDown={(event) => {
                    if (
                      event.key === "ArrowRight" ||
                      event.key === "ArrowLeft"
                    ) {
                      event.preventDefault();
                      const tabs: ControlTab[] = [
                        "content",
                        "style",
                        "position",
                        "logo",
                      ];
                      const next =
                        tabs[
                          (index + (event.key === "ArrowRight" ? 1 : 3)) % 4
                        ];
                      setTab(next);
                      document.getElementById(`tab-${next}`)?.focus();
                    }
                  }}
                >
                  <Icon size={21} />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>
          <div
            ref={panel}
            id="editor-control-panel"
            role="tabpanel"
            aria-labelledby={`tab-${tab}`}
          >
            <EditorControls
              issues={issues}
              store={store}
              tab={tab}
              onClearDrafts={() => void clearSavedDrafts()}
            />
          </div>
        </aside>
      </main>
      <div className="mobile-editor-actions">
        <p>Happy with your card?</p>
        <button
          className="button primary"
          disabled={!ready || exporting}
          onClick={() => exportDialog.current?.showModal()}
        >
          <Download size={17} />
          Download your card
        </button>
      </div>
      <dialog
        ref={exportDialog}
        className="export-dialog"
        aria-labelledby="export-title"
      >
        <div className="dialog-heading">
          <h2 id="export-title">Ready to make an impression?</h2>
          <button
            className="icon-button"
            aria-label="Close export"
            onClick={() => exportDialog.current?.close()}
          >
            <X size={21} />
          </button>
        </div>
        <p>Download your card at its full 1080 × 1080 resolution.</p>
        {defaultName && (
          <div className="name-warning" role="alert">
            <strong>Your card still says “YOUR BUSINESS”.</strong>
            <p>Change it to your name or remove it before downloading.</p>
            <div>
              <button className="button" onClick={editBusinessName}>
                Edit name
              </button>
              <button
                className="button"
                onClick={() => {
                  store.getState().update("business-name", { text: "" });
                  exportDialog.current?.querySelector("select")?.focus();
                }}
              >
                Remove name
              </button>
            </div>
          </div>
        )}
        <label className="field">
          <span>Image format</span>
          <select
            value={format}
            onChange={(event) => {
              setFormat(event.target.value as "png" | "jpeg");
              setDownload(undefined);
            }}
          >
            <option value="png">PNG — best quality</option>
            <option value="jpeg">JPEG — smaller file</option>
          </select>
        </label>
        {issues.length > 0 && (
          <p className="error-message" role="alert">
            Resolve the card issues before downloading.
          </p>
        )}
        <button
          className="button primary full-width"
          disabled={!ready || exporting || issues.length > 0}
          onClick={() => void exportCard()}
        >
          <Download size={18} />
          {exporting ? "Preparing image…" : `Download ${format.toUpperCase()}`}
        </button>
        <p className="dialog-note">
          No watermark. No account. Just your good wishes.
        </p>
      </dialog>
      <div role="status" aria-live="polite" aria-atomic="true">
        {download && (
          <section
            className="download-notice"
            aria-label="Download confirmation"
          >
            <div className="download-notice-heading">
              <strong>
                <Check size={18} aria-hidden="true" />
                Your {download.format.toUpperCase()} card is ready
              </strong>
              <button
                className="icon-button"
                aria-label="Dismiss download confirmation"
                onClick={() => setDownload(undefined)}
              >
                <X size={18} />
              </button>
            </div>
            <p>
              Check your browser’s downloads, or open the image to save or
              share.
            </p>
            <div className="download-notice-actions">
              <a
                href={download.url}
                download={download.filename}
                onClick={() => track("retry", template.id)}
              >
                Download again
              </a>
              <a href={download.url} target="_blank" rel="noreferrer">
                Open image
              </a>
            </div>
          </section>
        )}
      </div>
      <dialog
        ref={previewDialog}
        onClose={() => {
          setPreview("");
          previewTrigger.current?.focus({ preventScroll: true });
          window.scrollTo({
            left: previewScroll.current.x,
            top: previewScroll.current.y,
            behavior: "instant",
          });
        }}
        className="preview-dialog"
        aria-labelledby="preview-title"
      >
        <div className="dialog-heading">
          <h2 id="preview-title">Your card, ready to share</h2>
          <button
            className="icon-button"
            aria-label="Close preview"
            onClick={() => previewDialog.current?.close()}
          >
            <X size={21} />
          </button>
        </div>
        {preview && <ZoomablePreview key={preview} src={preview} />}
        <p>Exactly the same image you’ll download. 1080 × 1080 px.</p>
      </dialog>
    </div>
  );
}
