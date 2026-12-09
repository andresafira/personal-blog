import { log, type Climb } from "./climbs";

type StoredClimb = Climb & { publishedEdit?: true };

const legacyKey = "andre.climbs.v1";
const storeName = "climbs";
let connection: Promise<IDBDatabase> | undefined;

function database() {
  return (connection ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("andre-climbing-log", 1);
    request.onupgradeneeded = () => {
      const store = request.result.createObjectStore(storeName, {
        keyPath: "id",
      });
      try {
        for (const entry of log.parse(
          JSON.parse(localStorage.getItem(legacyKey) || "[]"),
        )) {
          store.put(entry);
        }
      } catch {
        request.transaction!.abort();
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  }));
}

export async function readClimbs(): Promise<StoredClimb[]> {
  const db = await database();
  return new Promise((resolve, reject) => {
    const request = db.transaction(storeName).objectStore(storeName).getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function writeClimb(entryOrId: StoredClimb | string) {
  const db = await database();
  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(storeName, "readwrite");
    const store = transaction.objectStore(storeName);
    if (typeof entryOrId === "string") store.delete(entryOrId);
    else store.put(entryOrId);
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error);
  });
}
