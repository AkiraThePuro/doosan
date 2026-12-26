// ============================================================================
// CATÁLOGO FOCADO DE FERRAMENTAS — PERTO / DOOSAN CNC
// [EDITE AQUI]: Somente os grupos usados na oficina (Brocas, Machos Helicoidais,
// Machos Laminadores, T-MAX, Fresas de Desbaste e Fresas de Acabamento).
// ============================================================================

export const CATALOG_SCHEMA_VERSION = 3;

export const TOOL_CATEGORIES = [
  'Brocas',
  'Machos Helicoidais',
  'Machos Laminadores',
  'T-MAX',
  'Fresas de Desbaste',
  'Fresas de Acabamento'
];

const t = (id, name, category, defaultSpec, color) => ({ id, name, category, defaultSpec, color });

export const DEFAULT_TOOLS = [
  // --- 1. BROCAS (VÁRIOS TAMANHOS) ---
  t('broca-centro', 'Broca de Centro 60°', 'Brocas', 'Ponteamento / guia inicial', '#38bdf8'),
  t('spot-drill-90', 'Broca de Pontear (Spot Drill) 90°', 'Brocas', '90° Metal Duro — Pontear/chanfrar', '#38bdf8'),
  t('spot-drill-120', 'Broca de Pontear (Spot Drill) 120°', 'Brocas', '120° Metal Duro — Guia', '#38bdf8'),
  t('broca-1-5', 'Broca Ø1,5mm', 'Brocas', 'Ø1,5mm — Metal Duro / HSS', '#3b82f6'),
  t('broca-2-0', 'Broca Ø2,0mm', 'Brocas', 'Ø2,0mm — Metal Duro / HSS', '#3b82f6'),
  t('broca-2-5', 'Broca Ø2,5mm (Pré-furo M3)', 'Brocas', 'Ø2,5mm — Metal Duro / HSS', '#3b82f6'),
  t('broca-3-0', 'Broca Ø3,0mm', 'Brocas', 'Ø3,0mm — Metal Duro / HSS', '#3b82f6'),
  t('broca-3-2', 'Broca Ø3,2mm', 'Brocas', 'Ø3,2mm — Metal Duro / HSS', '#3b82f6'),
  t('broca-3-3', 'Broca Ø3,3mm (Pré-furo M4)', 'Brocas', 'Ø3,3mm — Metal Duro / HSS', '#3b82f6'),
  t('broca-3-5', 'Broca Ø3,5mm', 'Brocas', 'Ø3,5mm — Metal Duro / HSS', '#3b82f6'),
  t('broca-4-0', 'Broca Ø4,0mm', 'Brocas', 'Ø4,0mm — Metal Duro / HSS', '#3b82f6'),
  t('broca-4-2', 'Broca Ø4,2mm (Pré-furo M5)', 'Brocas', 'Ø4,2mm — Metal Duro / HSS', '#3b82f6'),
  t('broca-4-5', 'Broca Ø4,5mm', 'Brocas', 'Ø4,5mm — Metal Duro / HSS', '#3b82f6'),
  t('broca-5-0', 'Broca Ø5,0mm (Pré-furo M6)', 'Brocas', 'Ø5,0mm — Metal Duro / HSS', '#3b82f6'),
  t('broca-5-5', 'Broca Ø5,5mm', 'Brocas', 'Ø5,5mm — Metal Duro / HSS', '#3b82f6'),
  t('broca-6-0', 'Broca Ø6,0mm', 'Brocas', 'Ø6,0mm — Metal Duro / HSS', '#3b82f6'),
  t('broca-6-5', 'Broca Ø6,5mm', 'Brocas', 'Ø6,5mm — Metal Duro / HSS', '#3b82f6'),
  t('broca-6-8', 'Broca Ø6,8mm (Pré-furo M8)', 'Brocas', 'Ø6,8mm — Metal Duro / HSS', '#3b82f6'),
  t('broca-7-0', 'Broca Ø7,0mm', 'Brocas', 'Ø7,0mm — Metal Duro / HSS', '#3b82f6'),
  t('broca-7-5', 'Broca Ø7,5mm', 'Brocas', 'Ø7,5mm — Metal Duro / HSS', '#3b82f6'),
  t('broca-8-0', 'Broca Ø8,0mm', 'Brocas', 'Ø8,0mm — Metal Duro / HSS', '#2563eb'),
  t('broca-8-5', 'Broca Ø8,5mm (Pré-furo M10)', 'Brocas', 'Ø8,5mm — Metal Duro / HSS', '#2563eb'),
  t('broca-9-0', 'Broca Ø9,0mm', 'Brocas', 'Ø9,0mm — Metal Duro / HSS', '#2563eb'),
  t('broca-10-0', 'Broca Ø10,0mm', 'Brocas', 'Ø10,0mm — Metal Duro / HSS', '#2563eb'),
  t('broca-10-2', 'Broca Ø10,2mm (Pré-furo M12)', 'Brocas', 'Ø10,2mm — Metal Duro / HSS', '#2563eb'),
  t('broca-10-5', 'Broca Ø10,5mm', 'Brocas', 'Ø10,5mm — Metal Duro / HSS', '#2563eb'),
  t('broca-11-0', 'Broca Ø11,0mm', 'Brocas', 'Ø11,0mm — Metal Duro / HSS', '#2563eb'),
  t('broca-12-0', 'Broca Ø12,0mm', 'Brocas', 'Ø12,0mm — Refrigeração interna / MD', '#2563eb'),
  t('broca-13-0', 'Broca Ø13,0mm', 'Brocas', 'Ø13,0mm — Metal Duro / HSS', '#1d4ed8'),
  t('broca-14-0', 'Broca Ø14,0mm (Pré-furo M16)', 'Brocas', 'Ø14,0mm — Metal Duro / HSS', '#1d4ed8'),
  t('broca-15-0', 'Broca Ø15,0mm', 'Brocas', 'Ø15,0mm — Metal Duro / HSS', '#1d4ed8'),
  t('broca-16-0', 'Broca Ø16,0mm', 'Brocas', 'Ø16,0mm — Metal Duro / Inserto', '#1d4ed8'),
  t('broca-18-0', 'Broca Ø18,0mm', 'Brocas', 'Ø18,0mm — Intercambiável / MD', '#1d4ed8'),
  t('broca-20-0', 'Broca Ø20,0mm (Inserto / U-Drill)', 'Brocas', 'Ø20,0mm — Com insertos', '#0369a1'),
  t('broca-25-0', 'Broca Ø25,0mm (Inserto / U-Drill)', 'Brocas', 'Ø25,0mm — Com insertos', '#0369a1'),
  t('broca-30-0', 'Broca Ø30,0mm (Inserto / U-Drill)', 'Brocas', 'Ø30,0mm — Com insertos', '#0369a1'),
  t('broca-32-0', 'Broca Ø32,0mm (Inserto / U-Drill)', 'Brocas', 'Ø32,0mm — Com insertos', '#0369a1'),
  t('broca-40-0', 'Broca Ø40,0mm (Inserto / U-Drill)', 'Brocas', 'Ø40,0mm — Com insertos', '#0369a1'),

  // --- 2. MACHOS HELICOIDAIS (VÁRIOS TAMANHOS) ---
  t('macho-hel-m2', 'Macho Helicoidal M2', 'Machos Helicoidais', 'M2 x 0,4 — Furo cego/passante', '#a855f7'),
  t('macho-hel-m2-5', 'Macho Helicoidal M2,5', 'Machos Helicoidais', 'M2,5 x 0,45 — Furo cego/passante', '#a855f7'),
  t('macho-hel-m3', 'Macho Helicoidal M3', 'Machos Helicoidais', 'M3 x 0,5 — Furo cego/passante', '#a855f7'),
  t('macho-hel-m4', 'Macho Helicoidal M4', 'Machos Helicoidais', 'M4 x 0,7 — Furo cego/passante', '#a855f7'),
  t('macho-hel-m5', 'Macho Helicoidal M5', 'Machos Helicoidais', 'M5 x 0,8 — Furo cego/passante', '#a855f7'),
  t('macho-hel-m6', 'Macho Helicoidal M6', 'Machos Helicoidais', 'M6 x 1,0 — Furo cego/passante', '#a855f7'),
  t('macho-hel-m8', 'Macho Helicoidal M8', 'Machos Helicoidais', 'M8 x 1,25 — Furo cego/passante', '#a855f7'),
  t('macho-hel-m10', 'Macho Helicoidal M10', 'Machos Helicoidais', 'M10 x 1,5 — Furo cego/passante', '#a855f7'),
  t('macho-hel-m12', 'Macho Helicoidal M12', 'Machos Helicoidais', 'M12 x 1,75 — Furo cego/passante', '#a855f7'),
  t('macho-hel-m14', 'Macho Helicoidal M14', 'Machos Helicoidais', 'M14 x 2,0 — Furo cego/passante', '#a855f7'),
  t('macho-hel-m16', 'Macho Helicoidal M16', 'Machos Helicoidais', 'M16 x 2,0 — Furo cego/passante', '#a855f7'),
  t('macho-hel-m18', 'Macho Helicoidal M18', 'Machos Helicoidais', 'M18 x 2,5 — Furo cego/passante', '#a855f7'),
  t('macho-hel-m20', 'Macho Helicoidal M20', 'Machos Helicoidais', 'M20 x 2,5 — Rosca pesada', '#a855f7'),

  // --- 3. MACHOS LAMINADORES (VÁRIOS TAMANHOS — SEM CAVACO) ---
  t('macho-lam-m2', 'Macho Laminador M2', 'Machos Laminadores', 'M2 x 0,4 — Conformação sem cavaco', '#7e22ce'),
  t('macho-lam-m2-5', 'Macho Laminador M2,5', 'Machos Laminadores', 'M2,5 x 0,45 — Conformação sem cavaco', '#7e22ce'),
  t('macho-lam-m3', 'Macho Laminador M3', 'Machos Laminadores', 'M3 x 0,5 — Conformação sem cavaco', '#7e22ce'),
  t('macho-lam-m4', 'Macho Laminador M4', 'Machos Laminadores', 'M4 x 0,7 — Conformação sem cavaco', '#7e22ce'),
  t('macho-lam-m5', 'Macho Laminador M5', 'Machos Laminadores', 'M5 x 0,8 — Conformação sem cavaco', '#7e22ce'),
  t('macho-lam-m6', 'Macho Laminador M6', 'Machos Laminadores', 'M6 x 1,0 — Conformação sem cavaco', '#7e22ce'),
  t('macho-lam-m8', 'Macho Laminador M8', 'Machos Laminadores', 'M8 x 1,25 — Conformação sem cavaco', '#7e22ce'),
  t('macho-lam-m10', 'Macho Laminador M10', 'Machos Laminadores', 'M10 x 1,5 — Conformação sem cavaco', '#7e22ce'),
  t('macho-lam-m12', 'Macho Laminador M12', 'Machos Laminadores', 'M12 x 1,75 — Conformação sem cavaco', '#7e22ce'),
  t('macho-lam-m14', 'Macho Laminador M14', 'Machos Laminadores', 'M14 x 2,0 — Conformação sem cavaco', '#7e22ce'),
  t('macho-lam-m16', 'Macho Laminador M16', 'Machos Laminadores', 'M16 x 2,0 — Conformação sem cavaco', '#7e22ce'),

  // --- 4. T-MAX (INTERCAMBIÁVEIS) ---
  t('tmax-20', 'T-MAX Ø20mm', 'T-MAX', 'Ø20mm — Insertos intercambiáveis', '#eab308'),
  t('tmax-25', 'T-MAX Ø25mm', 'T-MAX', 'Ø25mm — Insertos intercambiáveis', '#eab308'),
  t('tmax-32', 'T-MAX Ø32mm', 'T-MAX', 'Ø32mm — Esquadrejamento / Desbaste', '#eab308'),
  t('tmax-40', 'T-MAX Ø40mm', 'T-MAX', 'Ø40mm — Faceamento / Esquadrejamento', '#eab308'),
  t('tmax-50', 'T-MAX Ø50mm', 'T-MAX', 'Ø50mm — Faceamento / Esquadrejamento', '#eab308'),
  t('tmax-63', 'T-MAX Ø63mm', 'T-MAX', 'Ø63mm — Cabeçote T-MAX', '#eab308'),
  t('tmax-80', 'T-MAX Ø80mm', 'T-MAX', 'Ø80mm — Faceamento pesado T-MAX', '#ca8a04'),
  t('tmax-100', 'T-MAX Ø100mm', 'T-MAX', 'Ø100mm — Faceamento pesado T-MAX', '#ca8a04'),
  t('tmax-alto-avanco', 'T-MAX Alto Avanço (High Feed)', 'T-MAX', 'Desbaste rápido baixo ap — Informar Ø', '#ca8a04'),

  // --- 5. FRESAS DE DESBASTE ---
  t('fresa-desb-6', 'Fresa de Desbaste Ø6mm', 'Fresas de Desbaste', 'Ø6mm — Quebra-cavaco / MD', '#ea580c'),
  t('fresa-desb-8', 'Fresa de Desbaste Ø8mm', 'Fresas de Desbaste', 'Ø8mm — Quebra-cavaco / MD', '#ea580c'),
  t('fresa-desb-10', 'Fresa de Desbaste Ø10mm', 'Fresas de Desbaste', 'Ø10mm — Quebra-cavaco / MD', '#ea580c'),
  t('fresa-desb-12', 'Fresa de Desbaste Ø12mm', 'Fresas de Desbaste', 'Ø12mm — Quebra-cavaco / MD', '#ea580c'),
  t('fresa-desb-14', 'Fresa de Desbaste Ø14mm', 'Fresas de Desbaste', 'Ø14mm — Quebra-cavaco / MD', '#ea580c'),
  t('fresa-desb-16', 'Fresa de Desbaste Ø16mm', 'Fresas de Desbaste', 'Ø16mm — Quebra-cavaco / MD', '#ea580c'),
  t('fresa-desb-20', 'Fresa de Desbaste Ø20mm', 'Fresas de Desbaste', 'Ø20mm — Desbaste pesado', '#c2410c'),
  t('fresa-desb-25', 'Fresa de Desbaste Ø25mm', 'Fresas de Desbaste', 'Ø25mm — Desbaste pesado', '#c2410c'),
  t('fresa-desb-alu-10', 'Fresa de Desbaste Alumínio Ø10mm', 'Fresas de Desbaste', 'Ø10mm — 3 cortes alumínio', '#f97316'),
  t('fresa-desb-alu-12', 'Fresa de Desbaste Alumínio Ø12mm', 'Fresas de Desbaste', 'Ø12mm — 3 cortes alumínio', '#f97316'),
  t('fresa-desb-alu-16', 'Fresa de Desbaste Alumínio Ø16mm', 'Fresas de Desbaste', 'Ø16mm — 3 cortes alumínio', '#f97316'),

  // --- 6. FRESAS DE ACABAMENTO ---
  t('fresa-acab-2', 'Fresa de Acabamento Ø2mm', 'Fresas de Acabamento', 'Ø2mm — Metal Duro 4 cortes', '#10b981'),
  t('fresa-acab-3', 'Fresa de Acabamento Ø3mm', 'Fresas de Acabamento', 'Ø3mm — Metal Duro 4 cortes', '#10b981'),
  t('fresa-acab-4', 'Fresa de Acabamento Ø4mm', 'Fresas de Acabamento', 'Ø4mm — Metal Duro 4 cortes', '#10b981'),
  t('fresa-acab-5', 'Fresa de Acabamento Ø5mm', 'Fresas de Acabamento', 'Ø5mm — Metal Duro 4 cortes', '#10b981'),
  t('fresa-acab-6', 'Fresa de Acabamento Ø6mm', 'Fresas de Acabamento', 'Ø6mm — Metal Duro 4 cortes', '#10b981'),
  t('fresa-acab-8', 'Fresa de Acabamento Ø8mm', 'Fresas de Acabamento', 'Ø8mm — Metal Duro 4 cortes', '#10b981'),
  t('fresa-acab-10', 'Fresa de Acabamento Ø10mm', 'Fresas de Acabamento', 'Ø10mm — Metal Duro 4 cortes', '#10b981'),
  t('fresa-acab-12', 'Fresa de Acabamento Ø12mm', 'Fresas de Acabamento', 'Ø12mm — Metal Duro 4/5 cortes', '#10b981'),
  t('fresa-acab-14', 'Fresa de Acabamento Ø14mm', 'Fresas de Acabamento', 'Ø14mm — Metal Duro 4/5 cortes', '#10b981'),
  t('fresa-acab-16', 'Fresa de Acabamento Ø16mm', 'Fresas de Acabamento', 'Ø16mm — Metal Duro 4/5 cortes', '#10b981'),
  t('fresa-acab-20', 'Fresa de Acabamento Ø20mm', 'Fresas de Acabamento', 'Ø20mm — Metal Duro 5/6 cortes', '#059669'),
  t('fresa-acab-esf-6', 'Fresa Esférica Acabamento Ø6mm', 'Fresas de Acabamento', 'Ø6mm R3 — Acabamento 3D', '#14b8a6'),
  t('fresa-acab-esf-8', 'Fresa Esférica Acabamento Ø8mm', 'Fresas de Acabamento', 'Ø8mm R4 — Acabamento 3D', '#14b8a6'),
  t('fresa-acab-esf-10', 'Fresa Esférica Acabamento Ø10mm', 'Fresas de Acabamento', 'Ø10mm R5 — Acabamento 3D', '#14b8a6'),
  t('fresa-acab-tor-10', 'Fresa Toroidal Acabamento Ø10mm R1', 'Fresas de Acabamento', 'Ø10mm — Raio de canto R1', '#14b8a6'),
  t('fresa-acab-tor-12', 'Fresa Toroidal Acabamento Ø12mm R1', 'Fresas de Acabamento', 'Ø12mm — Raio de canto R1', '#14b8a6'),
  t('fresa-chanfro-90', 'Fresa Chanfradora 90°', 'Fresas de Acabamento', 'Quebra de canto / chanfro 45°', '#22c55e')
];
