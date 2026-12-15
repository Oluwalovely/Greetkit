import { afterEach, describe, expect, it, vi } from "vitest";
import { DraftWriter } from "@/lib/editor/draft-writer";
import { createDraft } from "@/lib/templates/schema";
import { templates } from "@/data/templates";

afterEach(() => vi.useRealTimers());
describe("draft write queue", () => {
  it("coalesces rapid edits and immediately flushes the latest draft", async () => {
    vi.useFakeTimers();
    const write = vi.fn(async () => {});
    const notify = vi.fn();
    const writer = new DraftWriter(write, notify);
    writer.schedule(createDraft(templates[0]));
    const latest = createDraft(templates[1]);
    writer.schedule(latest);
    expect(write).not.toHaveBeenCalled();
    await writer.flush();
    expect(write).toHaveBeenCalledExactlyOnceWith(latest);
    expect(notify).toHaveBeenLastCalledWith("saved");
    await vi.runAllTimersAsync();
    expect(write).toHaveBeenCalledTimes(1);
  });
  it("serializes writes without announcing an old snapshot as saved", async () => {
    vi.useFakeTimers();
    let finish!: () => void;
    const write = vi
      .fn()
      .mockImplementationOnce(
        () =>
          new Promise<void>((resolve) => {
            finish = resolve;
          }),
      )
      .mockResolvedValue(undefined);
    const notify = vi.fn();
    const writer = new DraftWriter(write, notify);
    writer.schedule(createDraft(templates[0]));
    const first = writer.flush();
    await Promise.resolve();
    writer.schedule(createDraft(templates[1]));
    const second = writer.flush();
    expect(write).toHaveBeenCalledTimes(1);
    finish();
    await first;
    expect(notify).not.toHaveBeenCalledWith("saved");
    await second;
    expect(write).toHaveBeenCalledTimes(2);
    expect(notify).toHaveBeenLastCalledWith("saved");
  });
  it("recovers from storage failure on a later save", async () => {
    vi.useFakeTimers();
    const error = new Error("quota");
    const write = vi
      .fn()
      .mockRejectedValueOnce(error)
      .mockResolvedValue(undefined);
    const notify = vi.fn();
    const writer = new DraftWriter(write, notify);
    writer.schedule(createDraft(templates[0]));
    await writer.flush();
    expect(notify).toHaveBeenLastCalledWith("error", error);
    writer.schedule(createDraft(templates[0]));
    await vi.advanceTimersByTimeAsync(300);
    expect(notify).toHaveBeenLastCalledWith("saved");
  });
});
