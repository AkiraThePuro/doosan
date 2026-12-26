// ============================================================================
// MOTOR REALISTA DE VIDA ÚTIL E DESGASTE DE FERRAMENTAS CNC
// [LÓGICA]: Calcula vida útil realista (em ciclos/peças) baseada na família e
// diâmetro real de cada ferramenta de usinagem (ISO 3685 / prática CNC Doosan).
// [CUIDADO]: Somente o Modo Liderança pode alterar limites ou zerar o desgaste.
// ============================================================================

// [LÓGICA]: Extrai o diâmetro numérico (em mm) do nome/spec da ferramenta
function extractDiameterMm(tool) {
  const text = `${tool?.name || ''} ${tool?.defaultSpec || ''}`;
  const match = text.match(/Ø\s*(\d+(?:[.,]\d+)?)/i) || text.match(/\bM(\d+(?:[.,]\d+)?)/i);
  if (!match) return null;
  const num = Number(match[1].replace(',', '.'));
  return Number.isFinite(num) ? num : null;
}

// [LÓGICA]: Retorna a vida útil realista padrão (em ciclos/peças) por tipo de ferramenta
export function getRealisticToolLife(tool) {
  if (!tool) return 250;
  const cat = String(tool.category || '');
  const id = String(tool.id || '');
  const name = String(tool.name || '').toLowerCase();
  const d = extractDiameterMm(tool);

  if (cat === 'Brocas') {
    if (id.includes('centro') || id.includes('spot-drill')) return 500;
    if (id.includes('udrill') || name.includes('u-drill') || id.includes('ponta-interc')) return 350;
    if (id.includes('canhao') || id.includes('8xd')) return 150;
    if (id.includes('md-3xd') || id.includes('md-5xd')) return 400;
    if (id.includes('escal')) return 240;
    if (d !== null) {
      if (d <= 2.4) return 80;
      if (d < 6.0) return 180;
      if (d <= 13.0) return 260;
      return 320;
    }
    return 220;
  }

  if (cat === 'Machos Helicoidais') {
    if (d !== null) {
      if (d <= 3.5) return 120;
      if (d <= 8) return 220;
      return 300;
    }
    return 200;
  }

  if (cat === 'Machos Laminadores') {
    // Machos laminadores sem cavaco possuem vida útil real ~2x–2,5x superior ao macho de corte
    if (d !== null) {
      if (d <= 3.5) return 350;
      if (d <= 8) return 550;
      return 650;
    }
    return 500;
  }

  if (cat === 'T-MAX') {
    if (id.includes('hf') || id.includes('alto-avanco')) return 380;
    return 450; // Por aresta de inserto intercambiável
  }

  if (cat === 'Fresas de Desbaste') {
    if (d !== null) {
      if (d <= 8) return 160;
      if (d <= 16) return 240;
      return 300;
    }
    return 220;
  }

  if (cat === 'Fresas de Acabamento') {
    if (id.includes('chanfro')) return 450;
    if (d !== null) {
      if (d <= 4) return 220;
      if (d <= 12) return 320;
      return 400;
    }
    return 320;
  }

  return 250;
}

export function createInitialWear(tool) {
  return {
    usedCycles: 0,
    maxCycles: getRealisticToolLife(tool),
    alertIgnored: false,
    alertIgnoredBy: null,
    alertIgnoredAt: null
  };
}

// [LÓGICA]: Normaliza dados de desgaste de uma torre já montada
export function getTurretWear(turret, tool) {
  if (!turret?.toolId || !tool) return null;
  const fallbackMax = getRealisticToolLife(tool);
  const w = turret.wear && typeof turret.wear === 'object' ? turret.wear : {};
  const maxCycles = Number.isFinite(Number(w.maxCycles)) && Number(w.maxCycles) > 0
    ? Math.round(Number(w.maxCycles))
    : fallbackMax;
  const usedCycles = Number.isFinite(Number(w.usedCycles)) && Number(w.usedCycles) >= 0
    ? Math.round(Number(w.usedCycles))
    : 0;
  const remaining = Math.max(0, maxCycles - usedCycles);
  const pctUsed = Math.min(100, Math.round((usedCycles / maxCycles) * 100));
  const pctRemaining = Math.max(0, 100 - pctUsed);
  const isExpired = usedCycles >= maxCycles;
  const isNearLimit = !isExpired && pctUsed >= 85;

  return {
    usedCycles,
    maxCycles,
    remaining,
    pctUsed,
    pctRemaining,
    isExpired,
    isNearLimit,
    alertIgnored: Boolean(w.alertIgnored && isExpired),
    alertIgnoredBy: w.alertIgnoredBy || null,
    alertIgnoredAt: w.alertIgnoredAt || null
  };
}
