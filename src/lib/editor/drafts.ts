import {
  parseDraft,
  type CardDraft,
  type CardTemplate,
} from "@/lib/templates/schema";

const DATABASE = "greetkit-guest-drafts";

async function database(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    let storage: IDBFactory;
    try {
      storage = window.indexedDB;
      if (!storage) throw new Error("unavailable");
    } catch {
      reject(
        new Error(
          "Browser storage is unavailable. Keep this tab open and download your card before leaving.",
        ),
      );
      return;
    }
    let finished = false;
    const timer = setTimeout(() => {
      finished = true;
      reject(
        new Error(
          "Browser storage is taking too long. Your card is open without restoring a draft; keep this tab open and download before leaving.",
        ),
      );
    }, 4000);
    let request: IDBOpenDBRequest;
    try {
      request = storage.open(DATABASE, 1);
    } catch {
      clearTimeout(timer);
      reject(
        new Error(
          "Browser storage is unavailable. Keep this tab open and download your card before leaving.",
        ),
      );
      return;
    }
    request.onupgradeneeded = () => request.result.createObjectStore("drafts");
    request.onsuccess = () => {
      clearTimeout(timer);
      if (finished) request.result.close();
      else {
        finished = true;
        request.result.onversionchange = () => request.result.close();
        resolve(request.result);
      }
    };
    request.onerror = () => {
      clearTimeout(timer);
      finished = true;
      reject(
        new Error(
          "Browser storage is unavailable. Keep this tab open to preserve your card.",
        ),
      );
    };
    request.onblocked = () => {
      clearTimeout(timer);
      finished = true;
      reject(new Error("Close other GreetKit tabs to enable draft storage."));
    };
  });
}

export async function clearDrafts(): Promise<void> {
  const db = await database();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction("drafts", "readwrite");
      tx.objectStore("drafts").clear();
      tx.oncomplete = () => resolve();
      tx.onerror = tx.onabort = () =>
        reject(
          new Error(
            "Saved drafts could not be cleared. Use your browser’s site-data settings instead.",
          ),
        );
    });
  } finally {
    db.close();
  }
}

export async function loadDraft(
  template: CardTemplate,
): Promise<CardDraft | undefined> {
  const db = await database();
  try {
    const result = await new Promise<unknown>((resolve, reject) => {
      const request = db
        .transaction("drafts", "readonly")
        .objectStore("drafts")
        .get(template.id);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    if (!result) return undefined;
    try {
      return parseDraft(result, template);
    } catch {
      throw new Error(
        "Your saved draft is from an incompatible template version. A fresh card has been opened; personalize it and save to replace the old draft.",
      );
    }
  } finally {
    db.close();
  }
}

export async function saveDraft(draft: CardDraft): Promise<void> {
  const db = await database();
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction("drafts", "readwrite");
      transaction.objectStore("drafts").put(draft, draft.templateId);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () =>
        reject(
          new Error(
            "Your draft could not be saved. Browser storage may be full. Download your card before leaving.",
          ),
        );
      transaction.onabort = () =>
        reject(
          new Error("Draft save was interrupted. Please try Save draft again."),
        );
    });
  } finally {
    db.close();
  }
}
