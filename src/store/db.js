const DB_NAME = 'AzLanCreatorOS_DB_v35';
const DB_VERSION = 1;
const STORE_PROJECTS = 'projects';
const STORE_KV = 'kv_store';

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE_PROJECTS)) db.createObjectStore(STORE_PROJECTS, { keyPath: 'id' });
      if (!db.objectStoreNames.contains(STORE_KV)) db.createObjectStore(STORE_KV, { keyPath: 'key' });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function kvGet(key, fallback = null) {
  try {
    const db = await openDB();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_KV, 'readonly');
      const req = tx.objectStore(STORE_KV).get(key);
      req.onsuccess = () => resolve(req.result ? req.result.value : fallback);
      req.onerror = () => resolve(fallback);
    });
  } catch {
    try {
      const raw = localStorage.getItem('az35_' + key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }
}

export async function kvSet(key, value) {
  try {
    const db = await openDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_KV, 'readwrite');
      tx.objectStore(STORE_KV).put({ key, value, updatedAt: Date.now() });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // fallback below
  }
  try {
    localStorage.setItem('az35_' + key, JSON.stringify(value));
  } catch {
    // quota fallback
  }
}

export async function saveProject(project) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_PROJECTS, 'readwrite');
    tx.objectStore(STORE_PROJECTS).put({ ...project, updatedAt: Date.now() });
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
  });
}

export async function listProjects() {
  try {
    const db = await openDB();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_PROJECTS, 'readonly');
      const req = tx.objectStore(STORE_PROJECTS).getAll();
      req.onsuccess = () => resolve((req.result || []).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)));
      req.onerror = () => resolve([]);
    });
  } catch {
    return [];
  }
}

export async function deleteProject(id) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_PROJECTS, 'readwrite');
    tx.objectStore(STORE_PROJECTS).delete(id);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
  });
}

export async function hashPIN(pin) {
  const data = new TextEncoder().encode(String(pin));
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function exportFullBackup() {
  const keys = [
    'profile', 'connectors', 'analytics', 'calendar', 'goals', 'notes',
    'saved', 'hooks_custom', 'bio_links', 'gifts', 'shoutouts', 'rules',
    'checklist', 'streak', 'complaints', 'settings', 'reminders',
    'web_portals', 'creator_consent', 'ui_prefs'
  ];
  const dump = { exportedAt: new Date().toISOString(), version: '5.0.0', data: {} };
  for (const k of keys) dump.data[k] = await kvGet(k, null);
  dump.projects = await listProjects();
  return dump;
}

export async function importFullBackup(jsonObj) {
  if (!jsonObj || !jsonObj.data) throw new Error('Invalid backup file');
  for (const [k, v] of Object.entries(jsonObj.data)) {
    if (v !== null && v !== undefined) await kvSet(k, v);
  }
  if (Array.isArray(jsonObj.projects)) {
    for (const p of jsonObj.projects) if (p && p.id) await saveProject(p);
  }
  return true;
}

export async function wipeAllLocalData() {
  try {
    const db = await openDB();
    await new Promise((resolve) => {
      const tx = db.transaction([STORE_KV, STORE_PROJECTS], 'readwrite');
      tx.objectStore(STORE_KV).clear();
      tx.objectStore(STORE_PROJECTS).clear();
      tx.oncomplete = () => resolve();
    });
  } catch {
    // ignore
  }
  Object.keys(localStorage).forEach((k) => {
    if (k.startsWith('az35_')) localStorage.removeItem(k);
  });
}
