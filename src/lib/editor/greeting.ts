export const GREETING_WORD_LIMIT = 50;

// Count words separated by whitespace. Keep contractions and hyphenated
// words together, and ignore standalone punctuation and emoji.
export function greetingWordCount(text: string) {
  return text.split(/\s+/u).filter((part) => /[\p{L}\p{N}]/u.test(part)).length;
}

// Both the content field and Fabric's hidden textarea use UTF-16 caret offsets.
// Reject an overflowing insertion before existing text instead of clipping the
// end of the user's message. Older, over-limit drafts can still be shortened.
export function limitGreetingInput(input: HTMLTextAreaElement, previous: string) {
  const next = input.value;
  const count = greetingWordCount(next);
  if (count <= GREETING_WORD_LIMIT) return;

  const before = greetingWordCount(previous);
  if (before > GREETING_WORD_LIMIT && count < before) return;

  const caret = input.selectionStart;
  if (caret === next.length && before <= GREETING_WORD_LIMIT) {
    let words = 0;
    for (const token of next.matchAll(/\S+/gu)) {
      if (!/[\p{L}\p{N}]/u.test(token[0])) continue;
      if (++words > GREETING_WORD_LIMIT) {
        const clipped = next.slice(0, token.index).trimEnd();
        // Keep a separator typed after word 50 so subsequent keystrokes
        // cannot accidentally become part of the final word.
        input.value = previous.trimEnd() === clipped ? previous : clipped;
        return;
      }
    }
  }

  const start = Math.max(0, caret - (next.length - previous.length));
  input.value = previous;
  input.setSelectionRange(start, start);
}
