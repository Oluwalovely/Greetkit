"use client";
import Image from "next/image";
import { useRef, useState, type PointerEvent } from "react";
import { Minus, Plus, RotateCcw } from "lucide-react";

type Point = { x: number; y: number };
type View = Point & { scale: number };
const initial: View = { x: 0, y: 0, scale: 1 };

/** A view-only transform of the exported image; never changes card geometry. */
export function ZoomablePreview({ src }: { src: string }) {
  const host = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, Point>());
  const current = useRef(initial);
  const tap = useRef<{ id: number; point: Point; time: number } | null>(null);
  const lastTap = useRef<{ point: Point; time: number } | null>(null);
  const start = useRef({ view: initial, center: { x: 0, y: 0 }, distance: 0 });
  const [view, setView] = useState(initial);
  function apply(next: View) {
    const width = host.current?.clientWidth ?? 0;
    const height = host.current?.clientHeight ?? 0;
    const scale = Math.max(1, Math.min(4, next.scale));
    const limitX = (width * (scale - 1)) / 2;
    const limitY = (height * (scale - 1)) / 2;
    current.current = {
      scale,
      x: Math.max(-limitX, Math.min(limitX, next.x)),
      y: Math.max(-limitY, Math.min(limitY, next.y)),
    };
    setView(current.current);
  }
  function geometry() {
    const [a, b = a] = [...pointers.current.values()];
    return a
      ? {
          center: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
          distance: Math.hypot(a.x - b.x, a.y - b.y),
        }
      : { center: { x: 0, y: 0 }, distance: 0 };
  }
  function rebase() {
    start.current = { view: current.current, ...geometry() };
  }
  function point(event: PointerEvent<HTMLDivElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    return {
      x: event.clientX - bounds.left - bounds.width / 2,
      y: event.clientY - bounds.top - bounds.height / 2,
    };
  }
  function end(event: PointerEvent<HTMLDivElement>) {
    if (pointers.current.delete(event.pointerId)) rebase();
  }
  function zoom(scale: number) {
    tap.current = null;
    lastTap.current = null;
    apply({ ...current.current, scale });
    rebase();
  }
  function toggleZoom(at: Point) {
    const v = current.current;
    if (v.scale > 1) apply(initial);
    else
      apply({
        scale: 2,
        x: at.x - (at.x - v.x) * 2,
        y: at.y - (at.y - v.y) * 2,
      });
  }
  return (
    <>
      <div
        ref={host}
        className="preview-viewport"
        role="group"
        aria-label="Zoomable card preview"
        tabIndex={0}
        onPointerDown={(event) => {
          if (event.button !== 0 || pointers.current.size >= 2) return;
          event.preventDefault();
          const at = point(event);
          // Only short, nearby, single-pointer taps qualify. Pinch/pan gestures
          // invalidate the sequence so their release cannot toggle the zoom.
          if (pointers.current.size === 0)
            tap.current = {
              id: event.pointerId,
              point: at,
              time: performance.now(),
            };
          else {
            tap.current = null;
            lastTap.current = null;
          }
          pointers.current.set(event.pointerId, at);
          event.currentTarget.setPointerCapture(event.pointerId);
          rebase();
        }}
        onPointerMove={(event) => {
          if (!pointers.current.has(event.pointerId)) return;
          const at = point(event);
          if (
            tap.current &&
            Math.hypot(at.x - tap.current.point.x, at.y - tap.current.point.y) >
              10
          ) {
            tap.current = null;
            lastTap.current = null;
          }
          pointers.current.set(event.pointerId, at);
          const next = geometry();
          const origin = start.current;
          const scale =
            origin.distance > 0 && pointers.current.size === 2
              ? Math.max(
                  1,
                  Math.min(
                    4,
                    (origin.view.scale * next.distance) / origin.distance,
                  ),
                )
              : origin.view.scale;
          const ratio = scale / origin.view.scale;
          apply({
            scale,
            x: next.center.x - (origin.center.x - origin.view.x) * ratio,
            y: next.center.y - (origin.center.y - origin.view.y) * ratio,
          });
        }}
        onPointerUp={(event) => {
          const candidate = tap.current;
          const now = performance.now();
          if (
            candidate?.id === event.pointerId &&
            now - candidate.time <= 300
          ) {
            const previous = lastTap.current;
            if (
              previous &&
              now - previous.time <= 350 &&
              Math.hypot(
                candidate.point.x - previous.point.x,
                candidate.point.y - previous.point.y,
              ) <= 28
            ) {
              toggleZoom(candidate.point);
              lastTap.current = null;
            } else lastTap.current = { point: candidate.point, time: now };
          } else lastTap.current = null;
          tap.current = null;
          end(event);
        }}
        onPointerCancel={(event) => {
          tap.current = null;
          lastTap.current = null;
          end(event);
        }}
        onLostPointerCapture={(event) => {
          if (pointers.current.has(event.pointerId)) {
            tap.current = null;
            lastTap.current = null;
            end(event);
          }
        }}
        onKeyDown={(event) => {
          if (event.key === "+" || event.key === "=") {
            event.preventDefault();
            zoom(current.current.scale + 0.5);
          } else if (event.key === "-") {
            event.preventDefault();
            zoom(current.current.scale - 0.5);
          } else if (event.key === "0") {
            event.preventDefault();
            tap.current = null;
            lastTap.current = null;
            apply(initial);
          } else if (
            ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(
              event.key,
            )
          ) {
            event.preventDefault();
            const v = current.current;
            apply({
              ...v,
              x:
                v.x +
                (event.key === "ArrowLeft"
                  ? 32
                  : event.key === "ArrowRight"
                    ? -32
                    : 0),
              y:
                v.y +
                (event.key === "ArrowUp"
                  ? 32
                  : event.key === "ArrowDown"
                    ? -32
                    : 0),
            });
          }
        }}
      >
        <Image
          src={src}
          alt="Full-resolution preview of your personalized greeting card"
          width={1080}
          height={1080}
          unoptimized
          draggable={false}
          style={{
            transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})`,
          }}
        />
      </div>
      <div
        className="preview-zoom-controls"
        role="group"
        aria-label="Preview zoom controls"
      >
        <button
          className="icon-button"
          aria-label="Zoom out"
          disabled={view.scale <= 1}
          onClick={() => zoom(view.scale - 0.5)}
        >
          <Minus size={18} />
        </button>
        <output aria-label="Preview zoom level">
          {Math.round(view.scale * 100)}%
        </output>
        <button
          className="icon-button"
          aria-label="Zoom in"
          disabled={view.scale >= 4}
          onClick={() => zoom(view.scale + 0.5)}
        >
          <Plus size={18} />
        </button>
        <button
          className="button"
          onClick={() => {
            tap.current = null;
            lastTap.current = null;
            apply(initial);
            rebase();
          }}
        >
          <RotateCcw size={16} />
          Reset zoom
        </button>
      </div>
      <p className="preview-gesture-hint">
        Pinch or double-tap to zoom, then drag to move. Double-tap again to fit.
      </p>
    </>
  );
}
