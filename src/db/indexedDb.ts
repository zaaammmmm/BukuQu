import { PersistedState } from '../types';

const DB_NAME = 'BukuQuDB';
const DB_VERSION = 2;
const SNAPSHOT_STORE = 'snapshots';
const SNAPSHOT_KEY = 'primary';

export const LEGACY_STORAGE_KEY = 'bukuqu_warung_bu_tini_v1';
export const PREFS_STORAGE_KEY = 'bukuqu_prefs_v1';

const OPERATIONAL_STORES = [
  'snapshots',
  'menus',
  'recipes',
  'transactions',
  'expenses',
  'ingredients',
  'inventoryMovements',
  'shoppingItems',
  'debts',
  'closings',
  'cashMovements',
] as const;

function openBukuQuDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB tidak tersedia di lingkungan ini'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;

      if (!db.objectStoreNames.contains('snapshots')) {
        db.createObjectStore('snapshots');
      }
      if (!db.objectStoreNames.contains('menus')) {
        const store = db.createObjectStore('menus', { keyPath: 'id' });
        store.createIndex('category', 'category', { unique: false });
      }
      if (!db.objectStoreNames.contains('recipes')) {
        const store = db.createObjectStore('recipes', { keyPath: 'id' });
        store.createIndex('menuId', 'menuId', { unique: false });
      }
      if (!db.objectStoreNames.contains('transactions')) {
        const store = db.createObjectStore('transactions', { keyPath: 'id' });
        store.createIndex('dateKey', 'dateKey', { unique: false });
      }
      if (!db.objectStoreNames.contains('expenses')) {
        const store = db.createObjectStore('expenses', { keyPath: 'id' });
        store.createIndex('dateKey', 'dateKey', { unique: false });
        store.createIndex('purpose', 'purpose', { unique: false });
      }
      if (!db.objectStoreNames.contains('ingredients')) {
        db.createObjectStore('ingredients', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('inventoryMovements')) {
        const store = db.createObjectStore('inventoryMovements', { keyPath: 'id' });
        store.createIndex('ingredientId', 'ingredientId', { unique: false });
        store.createIndex('dateKey', 'dateKey', { unique: false });
      }
      if (!db.objectStoreNames.contains('shoppingItems')) {
        db.createObjectStore('shoppingItems', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('debts')) {
        const store = db.createObjectStore('debts', { keyPath: 'id' });
        store.createIndex('status', 'status', { unique: false });
      }
      if (!db.objectStoreNames.contains('closings')) {
        db.createObjectStore('closings', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('cashMovements')) {
        const store = db.createObjectStore('cashMovements', { keyPath: 'id' });
        store.createIndex('dateKey', 'dateKey', { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Gagal membuka IndexedDB'));
  });
}

export async function loadPersistedStateFromDb(): Promise<{
  state: Partial<PersistedState> | null;
  migratedFromLegacy: boolean;
}> {
  try {
    const db = await openBukuQuDb();
    const fromDb = await new Promise<Partial<PersistedState> | null>((resolve, reject) => {
      const tx = db.transaction(SNAPSHOT_STORE, 'readonly');
      const store = tx.objectStore(SNAPSHOT_STORE);
      const req = store.get(SNAPSHOT_KEY);
      req.onsuccess = () => resolve((req.result as Partial<PersistedState>) || null);
      req.onerror = () => reject(req.error);
    });
    db.close();

    if (fromDb) {
      return { state: fromDb, migratedFromLegacy: false };
    }
  } catch {
    // Fallback to legacy check below if IDB unavailable
  }

  // One-time migration from legacy localStorage blob
  try {
    const raw = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return { state: parsed, migratedFromLegacy: true };
    }
  } catch {
    // Ignore parse error
  }

  return { state: null, migratedFromLegacy: false };
}

/**
 * Persists the entire state atomically across both the canonical snapshot store
 * and normalized domain object stores in a single IndexedDB readwrite transaction.
 */
export async function savePersistedStateToDb(state: PersistedState): Promise<void> {
  const db = await openBukuQuDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([...OPERATIONAL_STORES], 'readwrite');
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('Transaksi IndexedDB gagal'));
      tx.onabort = () => reject(tx.error || new Error('Transaksi IndexedDB dibatalkan'));

      tx.objectStore('snapshots').put(state, SNAPSHOT_KEY);

      const syncCollection = <T extends { id: string }>(
        storeName: (typeof OPERATIONAL_STORES)[number],
        rows: T[]
      ) => {
        const store = tx.objectStore(storeName);
        store.clear();
        for (const row of rows) {
          store.put(row);
        }
      };

      syncCollection('menus', state.menus);
      syncCollection('recipes', state.recipes);
      syncCollection('transactions', state.transactions);
      syncCollection('expenses', state.expenses);
      syncCollection('ingredients', state.ingredients);
      syncCollection('inventoryMovements', state.inventoryMovements);
      syncCollection('shoppingItems', state.shoppingItems);
      syncCollection('debts', state.debts);
      syncCollection('closings', state.closings);
      syncCollection('cashMovements', state.cashMovements);
    });

    // Clear legacy monolithic key after successful IndexedDB write (PRD §7.4)
    try {
      localStorage.removeItem(LEGACY_STORAGE_KEY);
    } catch {
      // Ignore
    }
  } finally {
    db.close();
  }
}

export async function clearAllIndexedDbData(): Promise<void> {
  const db = await openBukuQuDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([...OPERATIONAL_STORES], 'readwrite');
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      for (const name of OPERATIONAL_STORES) {
        tx.objectStore(name).clear();
      }
    });
  } finally {
    db.close();
  }
}

export interface StorageStatusInfo {
  supported: boolean;
  persisted: boolean;
  usageBytes: number | null;
  quotaBytes: number | null;
}

export async function ensurePersistentStorageAndReadStatus(): Promise<StorageStatusInfo> {
  const supported = typeof navigator !== 'undefined' && Boolean(navigator.storage);
  if (!supported) {
    return { supported: false, persisted: false, usageBytes: null, quotaBytes: null };
  }

  let persisted = false;
  try {
    if (typeof navigator.storage.persisted === 'function') {
      persisted = await navigator.storage.persisted();
    }
    if (!persisted && typeof navigator.storage.persist === 'function') {
      persisted = await navigator.storage.persist();
    }
  } catch {
    // Ignore permission/browser quirks
  }

  let usageBytes: number | null = null;
  let quotaBytes: number | null = null;
  try {
    if (typeof navigator.storage.estimate === 'function') {
      const est = await navigator.storage.estimate();
      usageBytes = typeof est.usage === 'number' ? est.usage : null;
      quotaBytes = typeof est.quota === 'number' ? est.quota : null;
    }
  } catch {
    // Ignore
  }

  return { supported, persisted, usageBytes, quotaBytes };
}
