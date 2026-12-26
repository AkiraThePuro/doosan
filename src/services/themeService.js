// ============================================================================
// SERVIÇO DE TEMA E CONTRASTE AUTOMÁTICO (WCAG)
// [LÓGICA]: Sanitiza cores, ajusta cor de texto invertida conforme luminância
// da cor escolhida e sincroniza meta[name="theme-color"] com o cabeçalho.
// ============================================================================

import { isValidHexColor } from '../utils/helpers.js';

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16)
  };
}

// [LÓGICA]: Calcula luminância relativa WCAG 2.1 para garantir contraste legível
function getRelativeLuminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const linear = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

// [LÓGICA]: Gera cor de hover suavemente mais clara ou escura conforme o tema
function deriveHoverColor(hex, isLightMode) {
  const { r, g, b } = hexToRgb(hex);
  const delta = isLightMode ? -24 : 24;
  const clamp = (v) => Math.max(0, Math.min(255, v));
  const toHex = (v) => clamp(v).toString(16).padStart(2, '0');
  return `#${toHex(r + delta)}${toHex(g + delta)}${toHex(b + delta)}`;
}

export function applyThemePreferences(preferences) {
  const themeMode = preferences.themeMode === 'light' ? 'light' : 'dark';
  const customTheme = preferences.customTheme || {};
  document.documentElement.setAttribute('data-theme', themeMode);

  const rootStyle = document.documentElement.style;
  if (isValidHexColor(customTheme.primary)) {
    const primary = customTheme.primary.trim();
    const hover = isValidHexColor(customTheme.hover)
      ? customTheme.hover.trim()
      : deriveHoverColor(primary, themeMode === 'light');
    const luminance = getRelativeLuminance(primary);
    const inverseText = luminance > 0.36 ? '#0f172a' : '#ffffff';

    rootStyle.setProperty('--color-primary', primary);
    rootStyle.setProperty('--color-primary-hover', hover);
    rootStyle.setProperty('--color-primary-soft', `${primary}26`);
    rootStyle.setProperty('--color-text-inverse', inverseText);
  } else {
    rootStyle.removeProperty('--color-primary');
    rootStyle.removeProperty('--color-primary-hover');
    rootStyle.removeProperty('--color-primary-soft');
    rootStyle.removeProperty('--color-text-inverse');
  }

  // [LÓGICA]: Sincroniza barra de status do celular com a cor real do .app-header
  const surfaceColor =
    getComputedStyle(document.documentElement).getPropertyValue('--color-surface').trim() ||
    (themeMode === 'light' ? '#ffffff' : '#181d25');

  const themeMeta = document.querySelector('meta[name="theme-color"]');
  if (themeMeta) {
    themeMeta.setAttribute('content', surfaceColor);
  }
}
