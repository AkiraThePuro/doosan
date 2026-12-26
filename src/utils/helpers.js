// ============================================================================
// FUNÇÕES UTILITÁRIAS REUTILIZÁVEIS E SANITIZAÇÃO
// [LÓGICA]: Anti-XSS, anti-CSS-injection, datas, bytes, JSON e Toast com ação.
// ============================================================================

import { APP_CONTENT } from '../config/content.js';

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;
const ALLOWED_CSS_VARS = new Set([
  'var(--color-primary)',
  'var(--color-status-empty)',
  'var(--color-status-ok)',
  'var(--color-status-warn)',
  'var(--color-status-danger)'
]);
const ALLOWED_TOAST_TYPES = new Set(['info', 'success', 'error']);

// [CUIDADO]: Sempre passe textos do usuário por escapeHtml() antes de usar innerHTML
export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// [CUIDADO]: Bloqueia CSS Injection permitindo apenas #RRGGBB ou tokens seguros do tema
export function sanitizeCssColor(value, fallback = APP_CONTENT.defaultAccentColor) {
  const str = String(value ?? '').trim();
  if (HEX_COLOR_RE.test(str) || ALLOWED_CSS_VARS.has(str)) {
    return str;
  }
  return HEX_COLOR_RE.test(fallback) || ALLOWED_CSS_VARS.has(fallback)
    ? fallback
    : '#f97316';
}

export function isValidHexColor(value) {
  return typeof value === 'string' && HEX_COLOR_RE.test(value.trim());
}

// [LÓGICA]: Normaliza texto para buscas (ignora acentos, maiúsculas e unifica ',' e '.' para medidas como 2.7 / 2,7)
export function normalizeText(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/,/g, '.')
    .toLowerCase()
    .trim();
}

export function formatDateTime(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function generateToolId(name) {
  const base = normalizeText(name)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 28);
  return `${base || 'ferramenta'}-${Date.now().toString(36)}`;
}

export function downloadJsonFile(data, filename) {
  const jsonText = JSON.stringify(data, null, 2);

  // [LÓGICA]: Dentro do APK Android, usa a folha nativa de compartilhamento (Drive, Arquivos, WhatsApp)
  if (typeof window.AndroidBackupBridge?.shareJson === 'function') {
    const ok = window.AndroidBackupBridge.shareJson(filename, jsonText);
    if (ok) return;
  }

  const blob = new Blob([jsonText], {
    type: 'application/json;charset=utf-8'
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadTextFile(text, filename, mime = 'text/csv;charset=utf-8') {
  const cleanMime = mime.split(';')[0].trim();
  if (typeof window.AndroidBackupBridge?.shareFile === 'function') {
    const ok = window.AndroidBackupBridge.shareFile(filename, text, cleanMime);
    if (ok) return;
  }
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// [CUIDADO]: Rejeita arquivos maiores que maxBytes antes da leitura (anti-DoS)
export function readJsonFile(file, maxBytes = APP_CONTENT.maxBackupBytes) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('Nenhum arquivo selecionado.'));
      return;
    }
    if (file.size > maxBytes) {
      reject(new Error(`Arquivo excede o limite de ${formatBytes(maxBytes)}.`));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        resolve(JSON.parse(String(reader.result || '')));
      } catch {
        reject(new Error('O arquivo selecionado não é um JSON válido.'));
      }
    };
    reader.onerror = () => reject(new Error('Não foi possível ler o arquivo.'));
    reader.readAsText(file, 'utf-8');
  });
}

// [LÓGICA]: Toast discreto com suporte opcional a botão de ação (ex: Desfazer)
export function showToast(message, type = 'info', options = {}) {
  const root = document.getElementById('toast-root');
  if (!root) return;

  const safeType = ALLOWED_TOAST_TYPES.has(type) ? type : 'info';
  const duration = options.duration || (options.actionLabel ? 5200 : 2800);

  const toast = document.createElement('div');
  toast.className = `toast toast--${safeType}`;

  const textSpan = document.createElement('span');
  textSpan.className = 'toast__text';
  textSpan.textContent = String(message);
  toast.appendChild(textSpan);

  let dismissed = false;
  function dismiss() {
    if (dismissed) return;
    dismissed = true;
    toast.classList.remove('toast--visible');
    setTimeout(() => toast.remove(), 240);
  }

  if (options.actionLabel && typeof options.onAction === 'function') {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn--primary btn--sm toast__action';
    btn.textContent = options.actionLabel;
    btn.addEventListener('click', () => {
      dismiss();
      options.onAction();
    });
    toast.appendChild(btn);
  }

  root.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add('toast--visible'));
  setTimeout(dismiss, duration);
}
