import type { CardDraft } from "@/lib/templates/schema";

/** Coalesce typing, serialize writes, and flush on explicit save/navigation.
 * A completed older write must not announce that a newer draft is saved. */
export class DraftWriter {
  private pending?: CardDraft;
  private timer?: ReturnType<typeof setTimeout>;
  private queue = Promise.resolve();
  private revision = 0;
  constructor(
    private write: (draft: CardDraft) => Promise<void>,
    private notify: (
      status: "saving" | "saved" | "error",
      error?: unknown,
    ) => void,
  ) {}
  schedule(draft: CardDraft) {
    this.pending = draft;
    this.revision++;
    this.notify("saving");
    clearTimeout(this.timer);
    this.timer = setTimeout(() => void this.flush(), 300);
  }
  flush() {
    clearTimeout(this.timer);
    const draft = this.pending;
    if (!draft) return this.queue;
    this.pending = undefined;
    const revision = this.revision;
    this.queue = this.queue
      .then(() => this.write(draft))
      .then(() => {
        if (revision === this.revision && !this.pending) this.notify("saved");
      })
      .catch((error: unknown) => {
        if (revision === this.revision) this.notify("error", error);
      });
    return this.queue;
  }
}
