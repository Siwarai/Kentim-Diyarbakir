const DB_NAME = 'KentimDiyarbakirDB';
const DB_VERSION = 1;
const STORE_REPORTS = 'reports';

const openDB = () => {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error('IndexedDB not supported'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE_REPORTS)) {
        db.createObjectStore(STORE_REPORTS, { keyPath: 'id' });
      }
    };
    request.onsuccess = (e) => resolve(e.target.result);
    request.onerror = (e) => reject(e.target.error);
  });
};

export const saveReportIndexedDB = async (report) => {
  if (!report || !report.id) return;
  try {
    const db = await openDB();
    const tx = db.transaction(STORE_REPORTS, 'readwrite');
    const store = tx.objectStore(STORE_REPORTS);
    store.put(report);
  } catch (e) {
    console.warn('IndexedDB saveReport error:', e);
  }
};

export const saveAllReportsIndexedDB = async (reports) => {
  if (!Array.isArray(reports)) return;
  try {
    const db = await openDB();
    const tx = db.transaction(STORE_REPORTS, 'readwrite');
    const store = tx.objectStore(STORE_REPORTS);
    reports.forEach(r => {
      if (r && r.id) store.put(r);
    });
  } catch (e) {
    console.warn('IndexedDB saveAllReports error:', e);
  }
};

export const getAllReportsIndexedDB = async () => {
  try {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_REPORTS, 'readonly');
      const store = tx.objectStore(STORE_REPORTS);
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => resolve([]);
    });
  } catch (e) {
    return [];
  }
};

export const deleteReportIndexedDB = async (id) => {
  if (!id) return;
  try {
    const db = await openDB();
    const tx = db.transaction(STORE_REPORTS, 'readwrite');
    const store = tx.objectStore(STORE_REPORTS);
    store.delete(id);
  } catch (e) {
    console.warn('IndexedDB deleteReport error:', e);
  }
};
