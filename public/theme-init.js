// [LÓGICA]: Aplica tema salvo antes do primeiro paint (evita flash visual e mantém CSP limpo)
(function initThemeBeforePaint() {
  try {
    var raw = localStorage.getItem('doosan_prefs_v1');
    if (!raw) return;
    var prefs = JSON.parse(raw);
    var mode = prefs && prefs.themeMode === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', mode);

    var primary = prefs && prefs.customTheme && prefs.customTheme.primary;
    if (typeof primary === 'string' && /^#[0-9a-fA-F]{6}$/.test(primary)) {
      document.documentElement.style.setProperty('--color-primary', primary);
      document.documentElement.style.setProperty('--color-primary-soft', primary + '26');
    }

    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', mode === 'light' ? '#ffffff' : '#181d25');
    }
  } catch (e) {
    // Silencioso: segue com tema escuro padrão
  }
})();
