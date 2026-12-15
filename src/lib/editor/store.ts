import { createStore } from "zustand/vanilla";
import {
  createDraft,
  type CardDraft,
  type CardElement,
  type CardTemplate,
} from "@/lib/templates/schema";

export interface EditorState {
  draft: CardDraft;
  past: CardDraft[];
  future: CardDraft[];
  selectedId: string | null;
  lastGroup: string | null;
  lastEdit: number;
  commit: (draft: CardDraft, group?: string) => void;
  update: (id: string, patch: Partial<CardElement>, group?: string) => void;
  select: (id: string | null) => void;
  undo: () => void;
  redo: () => void;
  reset: () => void;
}

export function createEditorStore(
  template: CardTemplate,
  initial = createDraft(template),
) {
  return createStore<EditorState>((set, get) => ({
    draft: initial,
    past: [],
    future: [],
    selectedId: "greeting-title",
    lastGroup: null,
    lastEdit: 0,
    commit: (draft, group) => {
      const state = get();
      if (JSON.stringify(state.draft) === JSON.stringify(draft)) return;
      const now = Date.now();
      const coalesce =
        group && state.lastGroup === group && now - state.lastEdit < 700;
      set({
        draft,
        past: coalesce ? state.past : [...state.past.slice(-39), state.draft],
        future: [],
        lastGroup: group ?? null,
        lastEdit: now,
      });
    },
    update: (id, patch, group) => {
      const draft = get().draft;
      get().commit(
        {
          ...draft,
          elements: draft.elements.map((item) =>
            item.id === id ? ({ ...item, ...patch } as CardElement) : item,
          ),
        },
        group,
      );
    },
    select: (selectedId) => set({ selectedId }),
    undo: () => {
      const state = get();
      const draft = state.past.at(-1);
      if (draft)
        set({
          draft,
          past: state.past.slice(0, -1),
          future: [state.draft, ...state.future],
          lastGroup: null,
        });
    },
    redo: () => {
      const state = get();
      const draft = state.future[0];
      if (draft)
        set({
          draft,
          future: state.future.slice(1),
          past: [...state.past, state.draft],
          lastGroup: null,
        });
    },
    reset: () => get().commit(createDraft(template)),
  }));
}
export type EditorStore = ReturnType<typeof createEditorStore>;
