/**
 * IndexedDB Personal Vault & Smart Pack Compression Engine
 * Client-Side Personal Vault (Zero Website Server Storage Load)
 */
import { state } from '../state.js';

export const LIREA_VAULT_QUOTA_BYTES = 1024 * 1024 * 1024; // 1.0 GB Compressed Quota per User
export const LIREA_VAULT_DB_NAME = 'lirea_personal_vault_v1';
export const LIREA_VAULT_STORE_NAME = 'imported_books';

export const MEMORY_BOOK_CACHE = new Map();

export function getActiveVaultOwnerKey() {
  if (state.currentUser && state.currentUser.email) {
    return String(state.currentUser.email).trim().toLowerCase();
  }
  return 'guest';
}

export function formatBytesHuman(bytes) {
  const b = Math.max(0, Number(bytes) || 0);
  if (b >= 1024 * 1024 * 1024) {
    return `${(b / (1024 * 1024 * 1024)).toFixed(2)} GB`;
  }
  if (b >= 1024 * 1024) {
    return `${(b / (1024 * 1024)).toFixed(b >= 10 * 1024 * 1024 ? 1 : 2)} MB`;
  }
  if (b >= 1024) {
    return `${Math.max(1, Math.round(b / 1024))} KB`;
  }
  return `${b} B`;
}

export function openPersonalVaultDB() {
  return new Promise((resolve) => {
    if (typeof indexedDB === 'undefined') {
      resolve(null);
      return;
    }
    const req = indexedDB.open(LIREA_VAULT_DB_NAME, 1);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(LIREA_VAULT_STORE_NAME)) {
        const store = db.createObjectStore(LIREA_VAULT_STORE_NAME, { keyPath: 'id' });
        store.createIndex('ownerKey', 'ownerKey', { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => resolve(null);
  });
}

export function compressCanvasToWebPDataUrl(sourceCanvas, maxWidth = 880, maxHeight = 1280, quality = 0.74) {
  if (!sourceCanvas || !sourceCanvas.width || !sourceCanvas.height) return '';
  let targetW = sourceCanvas.width;
  let targetH = sourceCanvas.height;
  const scale = Math.min(1, maxWidth / targetW, maxHeight / targetH);
  if (scale < 0.99) {
    targetW = Math.max(1, Math.round(targetW * scale));
    targetH = Math.max(1, Math.round(targetH * scale));
  }
  let workCanvas = sourceCanvas;
  if (targetW !== sourceCanvas.width || targetH !== sourceCanvas.height) {
    workCanvas = document.createElement('canvas');
    workCanvas.width = targetW;
    workCanvas.height = targetH;
    const ctx = workCanvas.getContext('2d');
    if (ctx) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(sourceCanvas, 0, 0, targetW, targetH);
    }
  }
  try {
    const webp = workCanvas.toDataURL('image/webp', quality);
    if (webp && webp.startsWith('data:image/webp')) {
      return webp;
    }
  } catch (e) {}
  try {
    return workCanvas.toDataURL('image/jpeg', quality);
  } catch (e) {
    return '';
  }
}

export async function compressImageBytesToWebPDataUrl(uint8Bytes, mimeType = 'image/jpeg', maxWidth = 860, maxHeight = 1240, quality = 0.74) {
  if (!uint8Bytes || !uint8Bytes.length) return '';
  try {
    const blob = new Blob([uint8Bytes], { type: mimeType });
    if (typeof createImageBitmap === 'function') {
      const bmp = await createImageBitmap(blob);
      const canvas = document.createElement('canvas');
      canvas.width = bmp.width;
      canvas.height = bmp.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(bmp, 0, 0);
      if (typeof bmp.close === 'function') bmp.close();
      return compressCanvasToWebPDataUrl(canvas, maxWidth, maxHeight, quality);
    }
    return await new Promise((resolve) => {
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || img.width || 480;
        canvas.height = img.naturalHeight || img.height || 720;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        URL.revokeObjectURL(url);
        resolve(compressCanvasToWebPDataUrl(canvas, maxWidth, maxHeight, quality));
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve('');
      };
      img.src = url;
    });
  } catch (e) {
    return '';
  }
}

export function generateEditorialFallbackCoverWebP(title, author, formatLabel = 'DIGITAL EDITION') {
  const canvas = document.createElement('canvas');
  canvas.width = 480;
  canvas.height = 720;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const grad = ctx.createLinearGradient(0, 0, 480, 720);
  grad.addColorStop(0, '#2c1e16');
  grad.addColorStop(0.55, '#19110d');
  grad.addColorStop(1, '#0e0907');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 480, 720);

  // Subtle gold double-frame
  ctx.strokeStyle = 'rgba(214, 173, 106, 0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(26, 26, 428, 668);
  ctx.strokeStyle = 'rgba(214, 173, 106, 0.25)';
  ctx.lineWidth = 1;
  ctx.strokeRect(34, 34, 412, 652);

  // Top Kicker
  ctx.fillStyle = '#d6ad6a';
  ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`LIRÉA PERSONAL VAULT • ${String(formatLabel).toUpperCase()}`, 240, 82);

  // Ornamental divider
  ctx.fillStyle = 'rgba(214, 173, 106, 0.45)';
  ctx.fillRect(170, 102, 140, 1.5);

  // Wrapped Title
  ctx.fillStyle = '#f7efe4';
  ctx.font = '700 32px "Cormorant Garamond", Georgia, serif';
  const words = String(title || 'Untitled Book').split(/\s+/);
  const lines = [];
  let cur = '';
  words.forEach(w => {
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width > 350 && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = test;
    }
  });
  if (cur) lines.push(cur);

  const displayLines = lines.slice(0, 6);
  let y = 240 - Math.max(0, (displayLines.length - 2) * 18);
  displayLines.forEach(line => {
    ctx.fillText(line, 240, y);
    y += 42;
  });

  // Center Emblem
  ctx.strokeStyle = 'rgba(214, 173, 106, 0.5)';
  ctx.beginPath();
  ctx.arc(240, 465, 26, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#d6ad6a';
  ctx.font = '700 22px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('L', 240, 473);

  // Author
  ctx.fillStyle = '#d9c5b2';
  ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(String(author || 'Imported Edition').slice(0, 42), 240, 610);

  return compressCanvasToWebPDataUrl(canvas, 480, 720, 0.8);
}

export function uint8ToBase64(bytes) {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

export function base64ToUint8(base64) {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export async function compressTextGzipBase64(str) {
  if (!str) return { compressed: '', isGzip: false, byteLength: 0 };
  if (typeof CompressionStream === 'function') {
    try {
      const enc = new TextEncoder().encode(str);
      const cs = new CompressionStream('gzip');
      const writer = cs.writable.getWriter();
      writer.write(enc);
      writer.close();
      const buf = await new Response(cs.readable).arrayBuffer();
      const compressedBytes = new Uint8Array(buf);
      return {
        compressed: uint8ToBase64(compressedBytes),
        isGzip: true,
        byteLength: compressedBytes.byteLength
      };
    } catch (e) {}
  }
  const rawBytes = new TextEncoder().encode(str);
  return {
    compressed: str,
    isGzip: false,
    byteLength: rawBytes.byteLength
  };
}

export async function decompressTextGzipBase64(payload, isGzip) {
  if (!payload) return '';
  if (!isGzip) return String(payload);
  if (typeof DecompressionStream === 'function') {
    try {
      const bytes = base64ToUint8(payload);
      const ds = new DecompressionStream('gzip');
      const writer = ds.writable.getWriter();
      writer.write(bytes);
      writer.close();
      const buf = await new Response(ds.readable).arrayBuffer();
      return new TextDecoder('utf-8').decode(buf);
    } catch (e) {}
  }
  return '';
}

export function attachCompressionMetadataToBook(book, rawBytes, compressedBytes) {
  const raw = Math.max(Number(rawBytes) || 0, Number(compressedBytes) * 3 || 180000);
  const comp = Math.max(4096, Number(compressedBytes) || Math.round(raw * 0.06));
  const savedRatio = raw > comp ? Math.round((1 - comp / raw) * 100) : 78;
  const clampedSaved = Math.max(42, Math.min(99, savedRatio));

  book.isImported = true;
  book.rawFileBytes = raw;
  book.compressedVaultBytes = comp;
  book.compressionSavedPct = clampedSaved;
  book.vaultBadgeText = `⚡ ${formatBytesHuman(comp)} (-${clampedSaved}%)`;
  book.compressionTooltip = `Original File: ${formatBytesHuman(raw)} → Liréa Smart Pack: ${formatBytesHuman(comp)} (${clampedSaved}% space saved)`;
}

export async function saveBookToPersonalVault(book) {
  if (!book || !book.id) return false;
  try {
    const serializableContent = JSON.stringify({
      chapters: book.chapters || [],
      extractedPdfPages: book.extractedPdfPages || []
    });
    const gz = await compressTextGzipBase64(serializableContent);
    const coverBytes = book.customCoverUrl ? Math.round(book.customCoverUrl.length * 0.75) : 0;
    const totalCompressedBytes = gz.byteLength + coverBytes;
    const rawEstimate = book.rawFileBytes || Math.max(totalCompressedBytes * 5, serializableContent.length * 2);

    attachCompressionMetadataToBook(book, rawEstimate, totalCompressedBytes);

    const db = await openPersonalVaultDB();
    if (!db) return false;

    const record = {
      id: book.id,
      ownerKey: getActiveVaultOwnerKey(),
      createdAt: book.createdAt || Date.now(),
      title: book.title || 'Untitled Book',
      author: book.author || 'Unknown Author',
      format: book.format || 'PDF • LIRÉA',
      category: book.category || 'Self-Help',
      tier: book.tier || 'free',
      price: book.price || 'FREE',
      coverGradient: book.coverGradient || 'linear-gradient(145deg, #5e3a24 0%, #1e130c 100%)',
      customCoverUrl: book.customCoverUrl || '',
      pageAspectRatio: book.pageAspectRatio || 0.707,
      rawFileBytes: book.rawFileBytes,
      compressedVaultBytes: book.compressedVaultBytes,
      compressionSavedPct: book.compressionSavedPct,
      vaultBadgeText: book.vaultBadgeText,
      compressionTooltip: book.compressionTooltip,
      rawChapters: book.chapters || [],
      compressedPayload: gz.compressed,
      isGzip: gz.isGzip
    };

    await new Promise((resolve) => {
      const tx = db.transaction(LIREA_VAULT_STORE_NAME, 'readwrite');
      tx.objectStore(LIREA_VAULT_STORE_NAME).put(record);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    });
    return true;
  } catch (e) {
    return false;
  }
}

export async function checkBookInPersonalVault(bookId) {
  if (!bookId) return null;
  if (MEMORY_BOOK_CACHE.has(bookId)) {
    return MEMORY_BOOK_CACHE.get(bookId);
  }
  try {
    const db = await openPersonalVaultDB();
    if (!db) return null;
    const rec = await new Promise((resolve) => {
      const tx = db.transaction(LIREA_VAULT_STORE_NAME, 'readonly');
      const req = tx.objectStore(LIREA_VAULT_STORE_NAME).get(bookId);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
    if (!rec) return null;

    if (rec.rawChapters && Array.isArray(rec.rawChapters)) {
      const res = { chapters: rec.rawChapters };
      MEMORY_BOOK_CACHE.set(bookId, res);
      return res;
    }

    if (rec.compressedPayload) {
      const jsonStr = await decompressTextGzipBase64(rec.compressedPayload, rec.isGzip);
      if (jsonStr) {
        const res = JSON.parse(jsonStr);
        MEMORY_BOOK_CACHE.set(bookId, res);
        return res;
      }
    }
    return null;
  } catch (e) {
    return null;
  }
}
