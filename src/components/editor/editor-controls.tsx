"use client";
import { useRef, useState } from "react";
import { useStore } from "zustand";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  ImagePlus,
  Italic,
  RotateCcw,
  Trash2,
  Upload,
} from "lucide-react";
import { labelFor } from "@/lib/editor/labels";
import { readLogo } from "@/lib/editor/logo";
import type { EditorStore } from "@/lib/editor/store";
import type { TextElement } from "@/lib/templates/schema";

export type ControlTab = "content" | "style" | "position" | "logo";

export function TextStyleControls({
  store,
  compact = false,
}: {
  store: EditorStore;
  compact?: boolean;
}) {
  const selected = useStore(store, (state) =>
    state.draft.elements.find((element) => element.id === state.selectedId),
  );
  if (selected?.type !== "text")
    return (
      <p className="control-hint">
        Select text on your card to change its style.
      </p>
    );
  const update = (patch: Partial<TextElement>) =>
    store.getState().update(selected.id, patch);
  return (
    <div className={compact ? "text-tools compact" : "text-tools"}>
      <label>
        <span className={compact ? "sr-only" : ""}>Font family</span>
        <select
          aria-label="Font family"
          value={selected.fontFamily}
          onChange={(event) =>
            update({
              fontFamily: event.target.value as TextElement["fontFamily"],
            })
          }
        >
          <option>Arial</option>
          <option>Georgia</option>
          <option>Verdana</option>
          <option>Times New Roman</option>
        </select>
      </label>
      <label className="font-size-control">
        <span className={compact ? "sr-only" : ""}>Font size</span>
        <input
          aria-label="Font size"
          type="number"
          min={selected.minFontSize}
          max={200}
          value={selected.fontSize}
          onChange={(event) => {
            const value = event.target.valueAsNumber;
            if (value >= selected.minFontSize && value <= 200)
              update({ fontSize: value });
          }}
        />
      </label>
      <div className="segmented" aria-label="Text emphasis">
        <button
          className="icon-button"
          type="button"
          title="Bold"
          aria-label="Bold"
          aria-pressed={selected.fontWeight === "bold"}
          onClick={() =>
            update({
              fontWeight: selected.fontWeight === "bold" ? "normal" : "bold",
            })
          }
        >
          <Bold size={18} />
        </button>
        <button
          className="icon-button"
          type="button"
          title="Italic"
          aria-label="Italic"
          aria-pressed={selected.fontStyle === "italic"}
          onClick={() =>
            update({
              fontStyle: selected.fontStyle === "italic" ? "normal" : "italic",
            })
          }
        >
          <Italic size={18} />
        </button>
      </div>
      <label className="colour-control">
        <span className={compact ? "sr-only" : ""}>Text colour</span>
        <input
          type="color"
          aria-label="Text colour"
          value={selected.color}
          onChange={(event) => update({ color: event.target.value })}
        />
      </label>
      <div className="segmented" aria-label="Text alignment">
        {(
          [
            { value: "left", icon: AlignLeft },
            { value: "center", icon: AlignCenter },
            { value: "right", icon: AlignRight },
          ] as const
        ).map(({ value, icon: Icon }) => (
          <button
            key={value}
            type="button"
            className="icon-button"
            aria-label={`Align ${value}`}
            title={`Align ${value}`}
            aria-pressed={selected.align === value}
            onClick={() => update({ align: value })}
          >
            <Icon size={18} />
          </button>
        ))}
      </div>
      {!compact && (
        <>
          <label>
            Line height
            <input
              type="number"
              aria-label="Line height"
              min={0.8}
              max={2}
              step={0.05}
              value={selected.lineHeight}
              onChange={(event) => {
                const value = event.target.valueAsNumber;
                if (value >= 0.8 && value <= 2) update({ lineHeight: value });
              }}
            />
          </label>
          <label>
            Minimum font size
            <input
              type="number"
              min={8}
              max={selected.fontSize}
              value={selected.minFontSize}
              onChange={(event) => {
                const value = event.target.valueAsNumber;
                if (value >= 8 && value <= selected.fontSize)
                  update({ minFontSize: value });
              }}
            />
          </label>
          <p className="control-hint">
            Text automatically fits within its box, down to the minimum size.
          </p>
        </>
      )}
    </div>
  );
}

export function EditorControls({
  store,
  tab,
  onClearDrafts,
}: {
  store: EditorStore;
  tab: ControlTab;
  onClearDrafts: () => void;
}) {
  const draft = useStore(store, (state) => state.draft);
  const selectedId = useStore(store, (state) => state.selectedId);
  const selected = draft.elements.find((element) => element.id === selectedId);
  const logo = draft.elements.find((element) => element.type === "image");
  const fileInput = useRef<HTMLInputElement>(null);
  const [logoError, setLogoError] = useState("");
  const [uploading, setUploading] = useState(false);
  const textElements = draft.elements.filter(
    (element) => element.type === "text",
  );
  const choose = (id: string) => store.getState().select(id);
  return (
    <div className="control-body">
      {tab === "content" && (
        <>
          <div className="panel-intro">
            <h2>Make it personal</h2>
            <p>A few words can make a lasting impression.</p>
          </div>
          {textElements.map((element) => (
            <label
              className={`field ${selectedId === element.id ? "selected-field" : ""}`}
              key={element.id}
            >
              <span>{labelFor(element.id)}</span>
              {element.id === "greeting-title" ||
              element.id === "greeting-message" ? (
                <textarea
                  rows={element.id === "greeting-message" ? 4 : 2}
                  value={element.text}
                  maxLength={5000}
                  onFocus={() => choose(element.id)}
                  onChange={(event) =>
                    store
                      .getState()
                      .update(
                        element.id,
                        { text: event.target.value },
                        `text:${element.id}`,
                      )
                  }
                />
              ) : (
                <input
                  value={element.text}
                  maxLength={5000}
                  onFocus={() => choose(element.id)}
                  onChange={(event) =>
                    store
                      .getState()
                      .update(
                        element.id,
                        { text: event.target.value },
                        `text:${element.id}`,
                      )
                  }
                />
              )}
            </label>
          ))}
          <p className="control-hint">
            Tip: double-click text on the card to edit it directly.
          </p>
        </>
      )}
      {(tab === "style" || tab === "position") && (
        <label className="field">
          <span>Selected element</span>
          <select
            value={selectedId ?? ""}
            onChange={(event) => choose(event.target.value)}
          >
            <option value="" disabled>
              Choose an element
            </option>
            {draft.elements
              .filter((item) => item.type === "text" || item.visible)
              .map((element) => (
                <option key={element.id} value={element.id}>
                  {labelFor(element.id)}
                </option>
              ))}
          </select>
        </label>
      )}
      {tab === "style" && (
        <>
          <h2 className="panel-section-title">Text style</h2>
          <TextStyleControls store={store} />
        </>
      )}
      {tab === "position" &&
        (selected ? (
          <>
            <h2 className="panel-section-title">Position & size</h2>
            <div className="position-fields">
              {(
                [
                  { key: "x", label: "Horizontal centre", min: 0, max: 1080 },
                  { key: "y", label: "Vertical centre", min: 0, max: 1080 },
                  { key: "width", label: "Box width", min: 10, max: 1080 },
                  { key: "height", label: "Box height", min: 10, max: 1080 },
                  { key: "angle", label: "Rotation (°)", min: -360, max: 360 },
                  { key: "scaleX", label: "Scale", min: 0.1, max: 5 },
                ] as const
              ).map(({ key, label, min, max }) => (
                <label key={key}>
                  {label}
                  <input
                    type="number"
                    min={min}
                    max={max}
                    step={key === "scaleX" ? 0.1 : 1}
                    value={Math.round(selected[key] * 100) / 100}
                    onChange={(event) => {
                      const value = event.target.valueAsNumber;
                      if (value >= min && value <= max)
                        store
                          .getState()
                          .update(
                            selected.id,
                            key === "scaleX"
                              ? { scaleX: value, scaleY: value }
                              : { [key]: value },
                          );
                    }}
                  />
                </label>
              ))}
            </div>
            <button
              className="button full-width"
              onClick={() =>
                store.getState().update(selected.id, {
                  x: 540,
                  angle: 0,
                  scaleX: 1,
                  scaleY: 1,
                })
              }
            >
              Centre horizontally & straighten
            </button>
            <p className="control-hint">
              Drag, resize, and rotate on the card, or use these precise
              controls. Keep every element inside the card.
            </p>
          </>
        ) : (
          <p>Select an element to adjust its position.</p>
        ))}
      {tab === "logo" && (
        <>
          <div className="panel-intro">
            <h2>Your business, front & centre</h2>
            <p>Add a personal signature with your logo.</p>
          </div>
          <input
            ref={fileInput}
            className="sr-only"
            type="file"
            aria-label="Upload business logo"
            accept="image/png,image/jpeg,image/webp"
            onChange={async (event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (!file || !logo) return;
              setUploading(true);
              setLogoError("");
              try {
                const src = await readLogo(file);
                store.getState().update(logo.id, {
                  src,
                  visible: true,
                  scaleX: 1,
                  scaleY: 1,
                });
                choose(logo.id);
              } catch (cause) {
                setLogoError(
                  cause instanceof Error
                    ? cause.message
                    : "The logo could not be loaded.",
                );
              } finally {
                setUploading(false);
              }
            }}
          />
          <button
            className="upload-zone"
            disabled={uploading}
            onClick={() => fileInput.current?.click()}
          >
            <ImagePlus size={32} />
            <strong>
              {uploading
                ? "Reading your logo…"
                : logo?.type === "image" && logo.src
                  ? "Replace your logo"
                  : "Upload your logo"}
            </strong>
            <span>PNG, JPEG or WebP · Up to 5 MB</span>
            <span className="button">
              <Upload size={16} />
              Choose image
            </span>
          </button>
          {logoError && (
            <p role="alert" className="error-message">
              {logoError}
            </p>
          )}
          {logo?.type === "image" && logo.src && (
            <button
              className="button full-width"
              onClick={() => {
                store
                  .getState()
                  .update(logo.id, { src: undefined, visible: false });
                choose("greeting-title");
              }}
            >
              <Trash2 size={16} />
              Remove logo
            </button>
          )}
          <p className="control-hint">
            Your image stays on this device. Drag its corners to resize; its
            proportions are preserved.
          </p>
        </>
      )}
      <div className="reset-section">
        <button
          className="button reset-button full-width"
          onClick={() => {
            if (
              window.confirm(
                "Reset this card to the original design? You can undo this action.",
              )
            )
              store.getState().reset();
          }}
        >
          <RotateCcw size={17} />
          Reset design
        </button>
        <p>Square format · 1080 × 1080 pixels</p>
        <button className="clear-drafts" onClick={onClearDrafts}>
          Clear saved drafts
        </button>
      </div>
    </div>
  );
}
