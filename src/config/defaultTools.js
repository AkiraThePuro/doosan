// ============================================================================
// CATÁLOGO COMPLETO DE USINAGEM & FURAÇÃO — PERTO S.A. / DOOSAN CNC
// [EDITE AQUI]: Contém TODAS as brocas métricas (0,5mm a 13,0mm passo 0,1mm,
// centesimais de macho laminador, 13,5 a 25,0mm passo 0,5mm, Centro, Spot,
// TSC 3xD/5xD/8xD, Canhão, Escalonadas e U-Drill), Machos Helicoidais,
// Machos Laminadores, T-MAX, Fresas de Desbaste e Fresas de Acabamento.
// ============================================================================

export const CATALOG_SCHEMA_VERSION = 4;

export const TOOL_CATEGORIES = [
  'Brocas',
  'Machos Helicoidais',
  'Machos Laminadores',
  'T-MAX',
  'Fresas de Desbaste',
  'Fresas de Acabamento'
];

const t = (id, name, category, defaultSpec, color) => ({ id, name, category, defaultSpec, color });

// [LÓGICA]: Anotações técnicas de pré-furos (corte, laminador 6H, passagem DIN e alargador H7)
const DRILL_ANNOTATIONS = {
  '1.25': { label: 'Pré-furo M1,6 Corte', spec: 'Ø1,25mm — Pré-furo M1,6x0,35 Corte' },
  '1.45': { label: 'Pré-furo M1,6 Lam.', spec: 'Ø1,45mm — Pré-furo M1,6x0,35 Laminador' },
  '1.6': { label: 'Pré-furo M2 Corte', spec: 'Ø1,60mm — Pré-furo M2x0,4 Corte' },
  '1.8': { label: 'Pré-furo M2 Laminador', spec: 'Ø1,80mm — Pré-furo M2x0,4 Laminador (6H)' },
  '2.05': { label: 'Pré-furo M2,5 Corte', spec: 'Ø2,05mm — Pré-furo M2,5x0,45 Corte' },
  '2.25': { label: 'Pré-furo M2,5 Laminador', spec: 'Ø2,25mm — Pré-furo M2,5x0,45 Laminador' },
  '2.3': { label: 'Pré-furo #4-40 UNC', spec: 'Ø2,30mm — #4-40 UNC Corte / M2,5 Lam. Alt.' },
  '2.5': { label: 'Pré-furo M3 Corte', spec: 'Ø2,50mm — Pré-furo M3x0,5 Corte' },
  '2.7': { label: 'Pré-furo #6-32 / M3 Lam.', spec: 'Ø2,70mm — #6-32 UNC / M3 Laminador (engaj. alto)' },
  '2.75': { label: 'Pré-furo M3 Laminador', spec: 'Ø2,75mm — Pré-furo M3x0,5 Laminador (6H Aço/Inox)' },
  '2.8': { label: 'Pré-furo M3 Lam. Alu', spec: 'Ø2,80mm — M3 Laminador (Alumínio) / Alargador Ø3 H7' },
  '2.9': { label: 'Pré-furo M3,5 Corte', spec: 'Ø2,90mm — Pré-furo M3,5x0,6 Corte / Alargador Ø3' },
  '3.15': { label: 'Pré-furo #6-32 Lam.', spec: 'Ø3,15mm — Pré-furo #6-32 UNC Laminador' },
  '3.2': { label: 'Pré-furo M3,5 Laminador', spec: 'Ø3,20mm — Pré-furo M3,5x0,6 Laminador' },
  '3.3': { label: 'Pré-furo M4 Corte', spec: 'Ø3,30mm — Pré-furo M4x0,7 Corte' },
  '3.4': { label: 'Passagem M3 / #8-32', spec: 'Ø3,40mm — Passagem M3 / Pré-furo #8-32 UNC' },
  '3.65': { label: 'Pré-furo M4 Laminador', spec: 'Ø3,65mm — Pré-furo M4x0,7 Laminador (6H)' },
  '3.7': { label: 'Pré-furo M4 Lam. Alu', spec: 'Ø3,70mm — Pré-furo M4x0,7 Laminador (Alumínio)' },
  '3.8': { label: 'Pré-furo #10-24 / #8-32 Lam.', spec: 'Ø3,80mm — #10-24 UNC / #8-32 Lam. / Alarg. Ø4' },
  '4.0': { label: 'Pré-furo #10-32 UNF', spec: 'Ø4,00mm — Pré-furo #10-32 UNF Corte' },
  '4.2': { label: 'Pré-furo M5 Corte', spec: 'Ø4,20mm — Pré-furo M5x0,8 Corte' },
  '4.5': { label: 'Passagem M4', spec: 'Ø4,50mm — Passagem livre M4 DIN 20273' },
  '4.6': { label: 'Pré-furo M5 Laminador', spec: 'Ø4,60mm — Pré-furo M5x0,8 Laminador (6H)' },
  '4.65': { label: 'Pré-furo M5 Lam. Inox', spec: 'Ø4,65mm — Pré-furo M5x0,8 Laminador (Aço/Inox)' },
  '4.8': { label: 'Alargador Ø5 H7', spec: 'Ø4,80mm — Pré-furo alargador Ø5 H7' },
  '5.0': { label: 'Pré-furo M6 Corte', spec: 'Ø5,00mm — Pré-furo M6x1,0 Corte' },
  '5.1': { label: 'Pré-furo 1/4"-20 UNC', spec: 'Ø5,10mm — Pré-furo 1/4"-20 UNC Corte' },
  '5.2': { label: 'Pré-furo M6x0,75 Fino', spec: 'Ø5,20mm — Pré-furo M6x0,75 Corte' },
  '5.5': { label: 'Passagem M5 / 1/4" UNF', spec: 'Ø5,50mm — Passagem M5 / 1/4"-28 UNF' },
  '5.55': { label: 'Pré-furo M6 Laminador', spec: 'Ø5,55mm — Pré-furo M6x1,0 Laminador (6H)' },
  '5.8': { label: '1/4" UNC Lam. / Alarg. Ø6', spec: 'Ø5,80mm — 1/4"-20 Laminador / Alargador Ø6 H7' },
  '6.0': { label: 'Pré-furo M7 Corte', spec: 'Ø6,00mm — Pré-furo M7x1,0 Corte' },
  '6.55': { label: 'Pré-furo M7 Laminador', spec: 'Ø6,55mm — Pré-furo M7x1,0 Laminador' },
  '6.6': { label: 'Passagem M6 / 5/16" UNC', spec: 'Ø6,60mm — Passagem M6 / 5/16"-18 UNC' },
  '6.8': { label: 'Pré-furo M8 Corte', spec: 'Ø6,80mm — Pré-furo M8x1,25 Corte' },
  '6.9': { label: 'Pré-furo 5/16"-24 UNF', spec: 'Ø6,90mm — Pré-furo 5/16"-24 UNF Corte' },
  '7.0': { label: 'Pré-furo M8x1,0 Fino', spec: 'Ø7,00mm — Pré-furo M8x1,0 Fino Corte' },
  '7.3': { label: 'Pré-furo 5/16" UNC Lam.', spec: 'Ø7,30mm — Pré-furo 5/16"-18 UNC Laminador' },
  '7.35': { label: 'Pré-furo M8 Lam. Apert.', spec: 'Ø7,35mm — Pré-furo M8x1,25 Laminador (6H)' },
  '7.4': { label: 'Pré-furo M8 Laminador', spec: 'Ø7,40mm — Pré-furo M8x1,25 Laminador (6H)' },
  '7.5': { label: 'Pré-furo M8x1,0 Lam.', spec: 'Ø7,50mm — Pré-furo M8x1,0 Laminador' },
  '7.8': { label: 'Alargador Ø8 H7', spec: 'Ø7,80mm — Pré-furo alargador Ø8 H7' },
  '8.0': { label: 'Pré-furo 3/8"-16 UNC', spec: 'Ø8,00mm — Pré-furo 3/8"-16 UNC Corte' },
  '8.5': { label: 'Pré-furo M10 Corte', spec: 'Ø8,50mm — M10x1,5 Corte / 3/8" UNF / 1/8" NPT' },
  '8.8': { label: 'M10x1,25 / G 1/8" BSP', spec: 'Ø8,80mm — M10x1,25 / G 1/8" BSP / 3/8" UNC Lam.' },
  '9.0': { label: 'Passagem M8 / M10x1,0', spec: 'Ø9,00mm — Passagem M8 / M10x1,0 Corte' },
  '9.25': { label: 'Pré-furo M10 Lam. Aço', spec: 'Ø9,25mm — Pré-furo M10x1,5 Laminador (Aço/Inox)' },
  '9.3': { label: 'Pré-furo M10 Laminador', spec: 'Ø9,30mm — Pré-furo M10x1,5 Laminador (6H)' },
  '9.4': { label: 'M10x1,25 Lam. / 7/16" UNC', spec: 'Ø9,40mm — M10x1,25 Laminador / 7/16"-14 UNC' },
  '9.8': { label: 'Alargador Ø10 H7', spec: 'Ø9,80mm — Pré-furo alargador Ø10 H7' },
  '10.2': { label: 'Pré-furo M12 Corte', spec: 'Ø10,20mm — Pré-furo M12x1,75 Corte' },
  '10.5': { label: 'Pré-furo M12x1,5 Fino', spec: 'Ø10,50mm — Pré-furo M12x1,5 Corte' },
  '10.8': { label: 'M12x1,25 / 1/2" UNC', spec: 'Ø10,80mm — M12x1,25 / 1/2"-13 UNC Corte' },
  '11.0': { label: 'Passagem M10', spec: 'Ø11,00mm — Passagem livre M10 DIN 20273' },
  '11.1': { label: 'Pré-furo 1/4"-18 NPT', spec: 'Ø11,10mm — Pré-furo 1/4"-18 NPT' },
  '11.15': { label: 'Pré-furo M12 Lam. Aço', spec: 'Ø11,15mm — Pré-furo M12x1,75 Laminador (Aço)' },
  '11.2': { label: 'Pré-furo M12 Laminador', spec: 'Ø11,20mm — Pré-furo M12x1,75 Laminador (6H)' },
  '11.5': { label: 'Pré-furo 1/2"-20 UNF', spec: 'Ø11,50mm — Pré-furo 1/2"-20 UNF Corte' },
  '11.8': { label: 'G 1/4" BSP / Alarg. Ø12', spec: 'Ø11,80mm — G 1/4" BSP / 1/2" UNC Lam. / Alarg. Ø12' },
  '12.0': { label: 'Pré-furo M14 Corte', spec: 'Ø12,00mm — Pré-furo M14x2,0 Corte — MD / TSC' },
  '12.5': { label: 'Pré-furo M14x1,5 Fino', spec: 'Ø12,50mm — Pré-furo M14x1,5 Corte' },
  '13.05': { label: 'Pré-furo M14 Laminador', spec: 'Ø13,05mm — Pré-furo M14x2,0 Laminador (6H)' },
  '13.1': { label: 'Pré-furo M14 Lam. Alu', spec: 'Ø13,10mm — Pré-furo M14x2,0 Laminador (Alumínio)' },
  '13.5': { label: 'Passagem M12 / 5/8" UNC', spec: 'Ø13,50mm — Passagem M12 / 5/8"-11 UNC' },
  '14.0': { label: 'Pré-furo M16 Corte', spec: 'Ø14,00mm — Pré-furo M16x2,0 Corte' },
  '14.5': { label: 'M16x1,5 / 3/8" NPT', spec: 'Ø14,50mm — M16x1,5 Fino / 3/8"-18 NPT' },
  '15.05': { label: 'Pré-furo M16 Laminador', spec: 'Ø15,05mm — Pré-furo M16x2,0 Laminador (6H)' },
  '15.1': { label: 'Pré-furo M16 Lam. Alu', spec: 'Ø15,10mm — Pré-furo M16x2,0 Laminador (Alumínio)' },
  '15.25': { label: 'Pré-furo G 3/8" BSP', spec: 'Ø15,25mm — Pré-furo G 3/8"-19 BSP' },
  '15.5': { label: 'Pré-furo M18 Corte', spec: 'Ø15,50mm — Pré-furo M18x2,5 Corte' },
  '16.5': { label: 'M18x1,5 / 3/4" UNC', spec: 'Ø16,50mm — M18x1,5 Fino / 3/4"-10 UNC' },
  '16.8': { label: 'Pré-furo M18 Laminador', spec: 'Ø16,80mm — Pré-furo M18x2,5 Laminador' },
  '17.5': { label: 'Pré-furo M20 / Pass. M16', spec: 'Ø17,50mm — Pré-furo M20x2,5 Corte / Passagem M16' },
  '18.0': { label: 'Pré-furo 1/2"-14 NPT', spec: 'Ø18,00mm — Pré-furo 1/2"-14 NPT' },
  '18.5': { label: 'Pré-furo M20x1,5 Fino', spec: 'Ø18,50mm — Pré-furo M20x1,5 Corte' },
  '18.8': { label: 'Pré-furo M20 Laminador', spec: 'Ø18,80mm — Pré-furo M20x2,5 Laminador' },
  '19.0': { label: 'Pré-furo G 1/2" BSP', spec: 'Ø19,00mm — Pré-furo G 1/2"-14 BSP' },
  '19.5': { label: 'Pré-furo M22 Corte', spec: 'Ø19,50mm — Pré-furo M22x2,5 Corte' },
  '21.0': { label: 'Pré-furo M24 Corte', spec: 'Ø21,00mm — Pré-furo M24x3,0 Corte' }
};

// [LÓGICA]: Medidas centesimais especiais (laminadores / roscas finas / polegada)
const SPECIAL_DRILLS = [
  1.25, 1.45, 2.05, 2.25, 2.55, 2.75, 3.15, 3.65, 4.65, 5.55,
  6.55, 6.75, 7.35, 9.25, 11.15, 13.05, 13.1, 15.05, 15.1, 15.25, 16.8, 18.8
];

// [LÓGICA]: Gera TODA a grade métrica sem erro de ponto flutuante (0,5 a 13,0 passo 0,1 + 13,5 a 25,0 passo 0,5)
function buildMetricDrills() {
  const values = new Set(SPECIAL_DRILLS);
  for (let d = 5; d <= 130; d += 1) values.add(d / 10);
  for (let d = 135; d <= 250; d += 5) values.add(d / 10);

  return [...values]
    .sort((a, b) => a - b)
    .map((mm) => {
      const isOneDec = Math.abs(mm * 10 - Math.round(mm * 10)) < 1e-6;
      const key = isOneDec ? mm.toFixed(1) : mm.toFixed(2);
      const pt = key.replace('.', ',');
      // [CUIDADO]: Evita colisão com IDs legados de U-Drill (broca-20-0 e broca-25-0)
      const id =
        mm === 20 || mm === 25
          ? `broca-solida-${key.replace('.', '-')}`
          : `broca-${key.replace('.', '-')}`;
      const ann = DRILL_ANNOTATIONS[key];
      const name = ann ? `Broca Ø${pt}mm (${ann.label})` : `Broca Ø${pt}mm`;
      const spec = ann
        ? `${ann.spec} — MD / HSS`
        : `Ø${pt}mm — Metal Duro / HSS${mm >= 12 ? ' / Refrig. interna' : ''}`;
      const color = mm < 4 ? '#3b82f6' : mm < 8 ? '#2563eb' : mm <= 13 ? '#1d4ed8' : '#1e40af';
      return t(id, name, 'Brocas', spec, color);
    });
}

function buildSpecialDrills() {
  const list = [
    // Brocas de Centro DIN 333 A (60°)
    t('broca-centro', 'Broca de Centro 60° (Padrão)', 'Brocas', 'DIN 333 A — Ponteamento / guia inicial', '#38bdf8'),
    t('broca-centro-n1', 'Broca de Centro Nº 1 (Ø1,0 / Haste 3,15)', 'Brocas', 'DIN 333 A — 60° HSS-Co / MD', '#38bdf8'),
    t('broca-centro-n2', 'Broca de Centro Nº 2 (Ø2,0 / Haste 5,0)', 'Brocas', 'DIN 333 A — 60° HSS-Co / MD', '#38bdf8'),
    t('broca-centro-n2-5', 'Broca de Centro Nº 2,5 (Ø2,5 / Haste 6,3)', 'Brocas', 'DIN 333 A — 60° HSS-Co / MD', '#38bdf8'),
    t('broca-centro-n3', 'Broca de Centro Nº 3 (Ø3,15 / Haste 8,0)', 'Brocas', 'DIN 333 A — 60° HSS-Co / MD', '#38bdf8'),
    t('broca-centro-n4', 'Broca de Centro Nº 4 (Ø4,0 / Haste 10,0)', 'Brocas', 'DIN 333 A — 60° HSS-Co / MD', '#38bdf8'),
    t('broca-centro-n5', 'Broca de Centro Nº 5 (Ø5,0 / Haste 12,5)', 'Brocas', 'DIN 333 A — 60° HSS-Co / MD', '#38bdf8'),

    // Spot Drills (Pontear)
    t('spot-drill-90', 'Broca de Pontear (Spot Drill) 90°', 'Brocas', '90° Metal Duro — Pontear e chanfrar 45°', '#38bdf8'),
    t('spot-drill-90-6', 'Spot Drill 90° Ø6mm', 'Brocas', '90° Metal Duro — Pontear / chanfro 45°', '#38bdf8'),
    t('spot-drill-90-8', 'Spot Drill 90° Ø8mm', 'Brocas', '90° Metal Duro — Pontear / chanfro 45°', '#38bdf8'),
    t('spot-drill-90-10', 'Spot Drill 90° Ø10mm', 'Brocas', '90° Metal Duro — Pontear / chanfro 45°', '#38bdf8'),
    t('spot-drill-90-12', 'Spot Drill 90° Ø12mm', 'Brocas', '90° Metal Duro — Pontear / chanfro 45°', '#38bdf8'),
    t('spot-drill-120', 'Broca de Pontear (Spot Drill) 120°', 'Brocas', '120° Metal Duro — Guia para brocas HSS 118°', '#38bdf8'),
    t('spot-drill-120-8', 'Spot Drill 120° Ø8mm', 'Brocas', '120° Metal Duro — Guia brocas HSS', '#38bdf8'),
    t('spot-drill-120-10', 'Spot Drill 120° Ø10mm', 'Brocas', '120° Metal Duro — Guia brocas HSS', '#38bdf8'),
    t('spot-drill-142-8', 'Spot Drill 142° Ø8mm', 'Brocas', '142° Metal Duro — Guia p/ brocas MD 140°', '#38bdf8'),
    t('spot-drill-142-10', 'Spot Drill 142° Ø10mm', 'Brocas', '142° Metal Duro — Guia p/ brocas MD 140°', '#38bdf8'),
    t('spot-drill-142-12', 'Spot Drill 142° Ø12mm', 'Brocas', '142° Metal Duro — Guia p/ brocas MD 140°', '#38bdf8')
  ];

  // Metal Duro Refrigeração Interna (TSC 3xD / 5xD / 8xD)
  const tscSizes = [3, 4, 4.2, 5, 6, 6.8, 8, 8.5, 10, 10.2, 12, 14, 16];
  tscSizes.forEach((mm) => {
    const key = mm.toFixed(1);
    const pt = key.replace('.', ',');
    list.push(t(`broca-md-3xd-${key.replace('.', '-')}`, `Broca MD Refrig. Interna 3xD Ø${pt}mm`, 'Brocas', `Ø${pt}mm — Metal Duro TSC 3xD`, '#0284c7'));
    list.push(t(`broca-md-5xd-${key.replace('.', '-')}`, `Broca MD Refrig. Interna 5xD Ø${pt}mm`, 'Brocas', `Ø${pt}mm — Metal Duro TSC 5xD`, '#0284c7'));
  });
  [4, 5, 6, 8, 10, 12].forEach((mm) => {
    list.push(t(`broca-md-8xd-${mm}`, `Broca MD Furo Profundo 8xD Ø${mm},0mm`, 'Brocas', `Ø${mm},0mm — TSC 8xD (pré-furo guia 1,5xD)`, '#0369a1'));
  });

  // Brocas Canhão (Gun Drills > 10xD)
  [3, 4, 5, 6, 8, 10, 12, 14, 16, 20].forEach((mm) => {
    list.push(t(`broca-canhao-${mm}`, `Broca Canhão (Gun Drill) Ø${mm},0mm`, 'Brocas', `Ø${mm},0mm — Furação profunda >10xD com TSC`, '#0369a1'));
  });

  // Brocas Escalonadas (DIN 912 Allen + Pré-furo/Chanfro + Chapas)
  [
    ['m3', 'M3 (Ø3,4 / Ø6,5mm)'], ['m4', 'M4 (Ø4,5 / Ø8,0mm)'], ['m5', 'M5 (Ø5,5 / Ø10,0mm)'],
    ['m6', 'M6 (Ø6,6 / Ø11,0mm)'], ['m8', 'M8 (Ø9,0 / Ø15,0mm)'], ['m10', 'M10 (Ø11,0 / Ø18,0mm)'],
    ['m12', 'M12 (Ø13,5 / Ø20,0mm)']
  ].forEach(([k, lbl]) => {
    list.push(t(`broca-escal-allen-${k}`, `Broca Escalonada Allen ${lbl}`, 'Brocas', 'DIN 912 — Passagem + rebaixo em 1 ciclo', '#0ea5e9'));
  });
  [
    ['m3', 'M3 (Ø2,5 + 90°)'], ['m4', 'M4 (Ø3,3 + 90°)'], ['m5', 'M5 (Ø4,2 + 90°)'],
    ['m6', 'M6 (Ø5,0 + 90°)'], ['m8', 'M8 (Ø6,8 + 90°)'], ['m10', 'M10 (Ø8,5 + 90°)'],
    ['m12', 'M12 (Ø10,2 + 90°)']
  ].forEach(([k, lbl]) => {
    list.push(t(`broca-escal-chanfro-${k}`, `Broca Escalonada Pré-furo + Chanfro ${lbl}`, 'Brocas', 'Furação + chanfro 90° em 1 passada', '#0ea5e9'));
  });
  list.push(
    t('broca-escal-4-12', 'Broca Escalonada Cônica Ø4–12mm', 'Brocas', 'Chapas e gabinetes — Passo 1mm', '#0ea5e9'),
    t('broca-escal-4-20', 'Broca Escalonada Cônica Ø4–20mm', 'Brocas', 'Chapas e gabinetes — Passo 2mm', '#0ea5e9'),
    t('broca-escal-4-32', 'Broca Escalonada Cônica Ø4–32mm', 'Brocas', 'Chapas e gabinetes — Passo 2mm', '#0ea5e9')
  );

  // Ponta Intercambiável (SumoCham / CoroDrill 870)
  [12, 13, 14, 15, 16, 18, 20, 22, 25].forEach((mm) => {
    list.push(t(`broca-ponta-interc-${mm}`, `Broca Ponta Intercambiável Ø${mm}mm`, 'Brocas', `Ø${mm}mm — SumoCham / CoroDrill 870`, '#075985'));
  });

  // U-Drills Intercambiáveis (Ø14 a Ø60mm — preserva IDs legados 20/25/30/32/40)
  const legacyUdrill = new Map([[20, 'broca-20-0'], [25, 'broca-25-0'], [30, 'broca-30-0'], [32, 'broca-32-0'], [40, 'broca-40-0']]);
  [14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 32, 34, 35, 36, 38, 40, 42, 45, 48, 50, 52, 55, 60].forEach((mm) => {
    const id = legacyUdrill.get(mm) || `broca-udrill-${mm}`;
    list.push(t(id, `Broca U-Drill (Inserto) Ø${mm}mm`, 'Brocas', `Ø${mm}mm — Insertos intercambiáveis 2xD–5xD`, '#075985'));
  });

  return list;
}

export const DEFAULT_TOOLS = [
  // === 1. BROCAS (COMPLETO) ===
  ...buildSpecialDrills(),
  ...buildMetricDrills(),

  // === 2. MACHOS HELICOIDAIS (CORTE) ===
  t('macho-hel-m1-6', 'Macho Helicoidal M1,6', 'Machos Helicoidais', 'M1,6 x 0,35 — Pré-furo Ø1,25mm', '#a855f7'),
  t('macho-hel-m2', 'Macho Helicoidal M2', 'Machos Helicoidais', 'M2 x 0,4 — Pré-furo Ø1,60mm', '#a855f7'),
  t('macho-hel-m2-5', 'Macho Helicoidal M2,5', 'Machos Helicoidais', 'M2,5 x 0,45 — Pré-furo Ø2,05mm', '#a855f7'),
  t('macho-hel-m3', 'Macho Helicoidal M3', 'Machos Helicoidais', 'M3 x 0,5 — Pré-furo Ø2,50mm', '#a855f7'),
  t('macho-hel-m3-5', 'Macho Helicoidal M3,5', 'Machos Helicoidais', 'M3,5 x 0,6 — Pré-furo Ø2,90mm', '#a855f7'),
  t('macho-hel-m4', 'Macho Helicoidal M4', 'Machos Helicoidais', 'M4 x 0,7 — Pré-furo Ø3,30mm', '#a855f7'),
  t('macho-hel-m5', 'Macho Helicoidal M5', 'Machos Helicoidais', 'M5 x 0,8 — Pré-furo Ø4,20mm', '#a855f7'),
  t('macho-hel-m6', 'Macho Helicoidal M6', 'Machos Helicoidais', 'M6 x 1,0 — Pré-furo Ø5,00mm', '#a855f7'),
  t('macho-hel-m7', 'Macho Helicoidal M7', 'Machos Helicoidais', 'M7 x 1,0 — Pré-furo Ø6,00mm', '#a855f7'),
  t('macho-hel-m8', 'Macho Helicoidal M8', 'Machos Helicoidais', 'M8 x 1,25 — Pré-furo Ø6,80mm', '#a855f7'),
  t('macho-hel-m10', 'Macho Helicoidal M10', 'Machos Helicoidais', 'M10 x 1,5 — Pré-furo Ø8,50mm', '#a855f7'),
  t('macho-hel-m12', 'Macho Helicoidal M12', 'Machos Helicoidais', 'M12 x 1,75 — Pré-furo Ø10,20mm', '#a855f7'),
  t('macho-hel-m14', 'Macho Helicoidal M14', 'Machos Helicoidais', 'M14 x 2,0 — Pré-furo Ø12,00mm', '#a855f7'),
  t('macho-hel-m16', 'Macho Helicoidal M16', 'Machos Helicoidais', 'M16 x 2,0 — Pré-furo Ø14,00mm', '#a855f7'),
  t('macho-hel-m18', 'Macho Helicoidal M18', 'Machos Helicoidais', 'M18 x 2,5 — Pré-furo Ø15,50mm', '#a855f7'),
  t('macho-hel-m20', 'Macho Helicoidal M20', 'Machos Helicoidais', 'M20 x 2,5 — Pré-furo Ø17,50mm', '#a855f7'),
  t('macho-hel-m22', 'Macho Helicoidal M22', 'Machos Helicoidais', 'M22 x 2,5 — Pré-furo Ø19,50mm', '#a855f7'),
  t('macho-hel-m24', 'Macho Helicoidal M24', 'Machos Helicoidais', 'M24 x 3,0 — Pré-furo Ø21,00mm', '#a855f7'),
  // Passo Fino + Polegada + Gás
  t('macho-hel-m8x1', 'Macho Helicoidal M8x1,0 (Fino)', 'Machos Helicoidais', 'Pré-furo Ø7,00mm', '#9333ea'),
  t('macho-hel-m10x1', 'Macho Helicoidal M10x1,0 (Fino)', 'Machos Helicoidais', 'Pré-furo Ø9,00mm', '#9333ea'),
  t('macho-hel-m10x125', 'Macho Helicoidal M10x1,25 (Fino)', 'Machos Helicoidais', 'Pré-furo Ø8,80mm', '#9333ea'),
  t('macho-hel-m12x125', 'Macho Helicoidal M12x1,25 (Fino)', 'Machos Helicoidais', 'Pré-furo Ø10,80mm', '#9333ea'),
  t('macho-hel-m12x15', 'Macho Helicoidal M12x1,5 (Fino)', 'Machos Helicoidais', 'Pré-furo Ø10,50mm', '#9333ea'),
  t('macho-hel-m14x15', 'Macho Helicoidal M14x1,5 (Fino)', 'Machos Helicoidais', 'Pré-furo Ø12,50mm', '#9333ea'),
  t('macho-hel-m16x15', 'Macho Helicoidal M16x1,5 (Fino)', 'Machos Helicoidais', 'Pré-furo Ø14,50mm', '#9333ea'),
  t('macho-hel-unc-6-32', 'Macho Helicoidal #6-32 UNC', 'Machos Helicoidais', 'Pré-furo Ø2,70 / 2,75mm', '#9333ea'),
  t('macho-hel-unc-8-32', 'Macho Helicoidal #8-32 UNC', 'Machos Helicoidais', 'Pré-furo Ø3,40mm', '#9333ea'),
  t('macho-hel-unc-10-24', 'Macho Helicoidal #10-24 UNC', 'Machos Helicoidais', 'Pré-furo Ø3,80mm', '#9333ea'),
  t('macho-hel-unf-10-32', 'Macho Helicoidal #10-32 UNF', 'Machos Helicoidais', 'Pré-furo Ø4,00mm', '#9333ea'),
  t('macho-hel-unc-1-4', 'Macho Helicoidal 1/4"-20 UNC', 'Machos Helicoidais', 'Pré-furo Ø5,10mm', '#9333ea'),
  t('macho-hel-unc-5-16', 'Macho Helicoidal 5/16"-18 UNC', 'Machos Helicoidais', 'Pré-furo Ø6,60mm', '#9333ea'),
  t('macho-hel-unc-3-8', 'Macho Helicoidal 3/8"-16 UNC', 'Machos Helicoidais', 'Pré-furo Ø8,00mm', '#9333ea'),
  t('macho-hel-unc-1-2', 'Macho Helicoidal 1/2"-13 UNC', 'Machos Helicoidais', 'Pré-furo Ø10,80mm', '#9333ea'),
  t('macho-hel-bsp-1-8', 'Macho Helicoidal G 1/8" BSP', 'Machos Helicoidais', 'Pré-furo Ø8,80mm', '#9333ea'),
  t('macho-hel-bsp-1-4', 'Macho Helicoidal G 1/4" BSP', 'Machos Helicoidais', 'Pré-furo Ø11,80mm', '#9333ea'),
  t('macho-hel-bsp-3-8', 'Macho Helicoidal G 3/8" BSP', 'Machos Helicoidais', 'Pré-furo Ø15,25mm', '#9333ea'),
  t('macho-hel-bsp-1-2', 'Macho Helicoidal G 1/2" BSP', 'Machos Helicoidais', 'Pré-furo Ø19,00mm', '#9333ea'),
  t('macho-hel-npt-1-8', 'Macho Helicoidal 1/8"-27 NPT', 'Machos Helicoidais', 'Pré-furo Ø8,50mm', '#9333ea'),
  t('macho-hel-npt-1-4', 'Macho Helicoidal 1/4"-18 NPT', 'Machos Helicoidais', 'Pré-furo Ø11,10mm', '#9333ea'),

  // === 3. MACHOS LAMINADORES (CONFORMAÇÃO SEM CAVACO) ===
  t('macho-lam-m1-6', 'Macho Laminador M1,6', 'Machos Laminadores', 'M1,6 x 0,35 — Pré-furo Ø1,45mm', '#7e22ce'),
  t('macho-lam-m2', 'Macho Laminador M2', 'Machos Laminadores', 'M2 x 0,4 — Pré-furo Ø1,80mm', '#7e22ce'),
  t('macho-lam-m2-5', 'Macho Laminador M2,5', 'Machos Laminadores', 'M2,5 x 0,45 — Pré-furo Ø2,25mm', '#7e22ce'),
  t('macho-lam-m3', 'Macho Laminador M3', 'Machos Laminadores', 'M3 x 0,5 — Pré-furo Ø2,75mm (2,7 / 2,8mm)', '#7e22ce'),
  t('macho-lam-m3-5', 'Macho Laminador M3,5', 'Machos Laminadores', 'M3,5 x 0,6 — Pré-furo Ø3,20mm', '#7e22ce'),
  t('macho-lam-m4', 'Macho Laminador M4', 'Machos Laminadores', 'M4 x 0,7 — Pré-furo Ø3,65mm (alt. 3,70mm)', '#7e22ce'),
  t('macho-lam-m5', 'Macho Laminador M5', 'Machos Laminadores', 'M5 x 0,8 — Pré-furo Ø4,60mm (alt. 4,65mm)', '#7e22ce'),
  t('macho-lam-m6', 'Macho Laminador M6', 'Machos Laminadores', 'M6 x 1,0 — Pré-furo Ø5,55mm (alt. 5,50mm)', '#7e22ce'),
  t('macho-lam-m8', 'Macho Laminador M8', 'Machos Laminadores', 'M8 x 1,25 — Pré-furo Ø7,40mm (alt. 7,35mm)', '#7e22ce'),
  t('macho-lam-m10', 'Macho Laminador M10', 'Machos Laminadores', 'M10 x 1,5 — Pré-furo Ø9,30mm (alt. 9,25mm)', '#7e22ce'),
  t('macho-lam-m12', 'Macho Laminador M12', 'Machos Laminadores', 'M12 x 1,75 — Pré-furo Ø11,20mm (alt. 11,15mm)', '#7e22ce'),
  t('macho-lam-m14', 'Macho Laminador M14', 'Machos Laminadores', 'M14 x 2,0 — Pré-furo Ø13,05 / 13,10mm', '#7e22ce'),
  t('macho-lam-m16', 'Macho Laminador M16', 'Machos Laminadores', 'M16 x 2,0 — Pré-furo Ø15,05 / 15,10mm', '#7e22ce'),
  t('macho-lam-m18', 'Macho Laminador M18', 'Machos Laminadores', 'M18 x 2,5 — Pré-furo Ø16,80mm', '#7e22ce'),
  t('macho-lam-m20', 'Macho Laminador M20', 'Machos Laminadores', 'M20 x 2,5 — Pré-furo Ø18,80mm', '#7e22ce'),
  t('macho-lam-m8x1', 'Macho Laminador M8x1,0 (Fino)', 'Machos Laminadores', 'Pré-furo Ø7,50 / 7,55mm', '#6b21a8'),
  t('macho-lam-m10x125', 'Macho Laminador M10x1,25 (Fino)', 'Machos Laminadores', 'Pré-furo Ø9,40mm', '#6b21a8'),
  t('macho-lam-m12x15', 'Macho Laminador M12x1,5 (Fino)', 'Machos Laminadores', 'Pré-furo Ø11,30mm', '#6b21a8'),
  t('macho-lam-unc-6-32', 'Macho Laminador #6-32 UNC', 'Machos Laminadores', 'Pré-furo Ø3,15mm', '#6b21a8'),
  t('macho-lam-unc-8-32', 'Macho Laminador #8-32 UNC', 'Machos Laminadores', 'Pré-furo Ø3,80mm', '#6b21a8'),
  t('macho-lam-unc-1-4', 'Macho Laminador 1/4"-20 UNC', 'Machos Laminadores', 'Pré-furo Ø5,80mm', '#6b21a8'),
  t('macho-lam-unc-5-16', 'Macho Laminador 5/16"-18 UNC', 'Machos Laminadores', 'Pré-furo Ø7,30mm', '#6b21a8'),
  t('macho-lam-unc-3-8', 'Macho Laminador 3/8"-16 UNC', 'Machos Laminadores', 'Pré-furo Ø8,80mm', '#6b21a8'),
  t('macho-lam-unc-1-2', 'Macho Laminador 1/2"-13 UNC', 'Machos Laminadores', 'Pré-furo Ø11,80mm', '#6b21a8'),

  // === 4. T-MAX (INTERCAMBIÁVEIS) ===
  t('tmax-16', 'T-MAX 90° Ø16mm', 'T-MAX', 'Ø16mm — Esquadrejamento / Insertos', '#eab308'),
  t('tmax-20', 'T-MAX 90° Ø20mm', 'T-MAX', 'Ø20mm — Esquadrejamento / Insertos', '#eab308'),
  t('tmax-25', 'T-MAX 90° Ø25mm', 'T-MAX', 'Ø25mm — Esquadrejamento / Insertos', '#eab308'),
  t('tmax-32', 'T-MAX 90° Ø32mm', 'T-MAX', 'Ø32mm — Esquadrejamento / Desbaste', '#eab308'),
  t('tmax-40', 'T-MAX 90° Ø40mm', 'T-MAX', 'Ø40mm — Faceamento / Esquadrejamento', '#eab308'),
  t('tmax-50', 'T-MAX 90° Ø50mm', 'T-MAX', 'Ø50mm — Faceamento / Esquadrejamento', '#eab308'),
  t('tmax-63', 'T-MAX 90° Ø63mm', 'T-MAX', 'Ø63mm — Cabeçote T-MAX 90°', '#eab308'),
  t('tmax-80', 'T-MAX 90° Ø80mm', 'T-MAX', 'Ø80mm — Faceamento pesado T-MAX', '#ca8a04'),
  t('tmax-fac45-50', 'T-MAX Faceador 45° Ø50mm', 'T-MAX', 'Ø50mm — Faceamento 45° / SEET', '#ca8a04'),
  t('tmax-fac45-63', 'T-MAX Faceador 45° Ø63mm', 'T-MAX', 'Ø63mm — Faceamento 45° / SEET', '#ca8a04'),
  t('tmax-fac45-80', 'T-MAX Faceador 45° Ø80mm', 'T-MAX', 'Ø80mm — Faceamento 45° pesado', '#ca8a04'),
  t('tmax-100', 'T-MAX Faceador 45° Ø100mm', 'T-MAX', 'Ø100mm — Grandes superfícies', '#ca8a04'),
  t('tmax-fac45-125', 'T-MAX Faceador 45° Ø125mm', 'T-MAX', 'Ø125mm — Passe leve BT40 / BT50', '#ca8a04'),
  t('tmax-alto-avanco', 'T-MAX Alto Avanço (High Feed)', 'T-MAX', 'Desbaste rápido baixo ap — Informar Ø', '#a16207'),
  t('tmax-hf-25', 'T-MAX Alto Avanço Ø25mm', 'T-MAX', 'Ø25mm — High Feed', '#a16207'),
  t('tmax-hf-32', 'T-MAX Alto Avanço Ø32mm', 'T-MAX', 'Ø32mm — High Feed', '#a16207'),
  t('tmax-hf-50', 'T-MAX Alto Avanço Ø50mm', 'T-MAX', 'Ø50mm — High Feed', '#a16207'),
  t('tmax-redonda-25', 'T-MAX Pastilha Redonda Ø25mm', 'T-MAX', 'Ø25mm — Copiamento 3D / R5', '#a16207'),
  t('tmax-redonda-32', 'T-MAX Pastilha Redonda Ø32mm', 'T-MAX', 'Ø32mm — Copiamento 3D / R6', '#a16207'),
  t('tmax-redonda-50', 'T-MAX Pastilha Redonda Ø50mm', 'T-MAX', 'Ø50mm — Copiamento 3D / R8', '#a16207'),
  t('tmax-alu-63', 'T-MAX Alumínio Polida Ø63mm', 'T-MAX', 'Ø63mm — Geometria positiva / Wiper', '#facc15'),

  // === 5. FRESAS DE DESBASTE ===
  ...[4, 5, 6, 8, 10, 12, 14, 16, 18, 20, 25].map((mm) =>
    t(`fresa-desb-${mm}`, `Fresa de Desbaste Ø${mm}mm`, 'Fresas de Desbaste', `Ø${mm}mm — Quebra-cavaco MD / Aço-Inox`, mm >= 20 ? '#c2410c' : '#ea580c')
  ),
  ...[6, 8, 10, 12, 14, 16, 20].map((mm) =>
    t(`fresa-desb-alu-${mm}`, `Fresa de Desbaste Alumínio Ø${mm}mm`, 'Fresas de Desbaste', `Ø${mm}mm — 3 cortes polida / DLC`, '#f97316')
  ),
  ...[8, 10, 12, 16, 20].map((mm) =>
    t(`fresa-desb-hsm-${mm}`, `Fresa Desbaste Trocoide HSM Ø${mm}mm`, 'Fresas de Desbaste', `Ø${mm}mm — 5–7 cortes quebra-cavaco`, '#c2410c')
  ),
  ...[8, 10, 12, 16].map((mm) =>
    t(`fresa-desb-long-${mm}`, `Fresa Desbaste Longa (4xD) Ø${mm}mm`, 'Fresas de Desbaste', `Ø${mm}mm — Paredes altas`, '#ea580c')
  ),

  // === 6. FRESAS DE ACABAMENTO ===
  ...[0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 12, 14, 16, 18, 20].map((mm) => {
    const lbl = Number.isInteger(mm) ? String(mm) : String(mm).replace('.', ',');
    const idKey = Number.isInteger(mm) ? String(mm) : String(mm).replace('.', '-');
    return t(`fresa-acab-${idKey}`, `Fresa de Acabamento Ø${lbl}mm`, 'Fresas de Acabamento', `Ø${lbl}mm — Metal Duro 4/5/6 cortes`, mm >= 18 ? '#059669' : '#10b981');
  }),
  ...[3, 4, 6, 8, 10, 12, 16, 20].map((mm) =>
    t(`fresa-acab-alu-${mm}`, `Fresa Acabamento Alumínio Ø${mm}mm`, 'Fresas de Acabamento', `Ø${mm}mm — 2/3 cortes polida / DLC`, '#34d399')
  ),
  ...[4, 6, 8, 10, 12, 16].map((mm) =>
    t(`fresa-acab-long-${mm}`, `Fresa Acabamento Pescoço Longo Ø${mm}mm`, 'Fresas de Acabamento', `Ø${mm}mm — Paredes profundas`, '#059669')
  ),
  ...[2, 3, 4, 6, 8, 10, 12, 16].map((mm) =>
    t(`fresa-acab-esf-${mm}`, `Fresa Esférica Acabamento Ø${mm}mm`, 'Fresas de Acabamento', `Ø${mm}mm R${mm / 2} — Acabamento 3D`, '#14b8a6')
  ),
  ...[
    ['6-r05', 'Ø6mm R0,5'], ['8-r1', 'Ø8mm R1'], ['10', 'Ø10mm R1'],
    ['12', 'Ø12mm R1'], ['16-r2', 'Ø16mm R2'], ['20-r2', 'Ø20mm R2']
  ].map(([k, lbl]) =>
    t(`fresa-acab-tor-${k}`, `Fresa Toroidal Acabamento ${lbl}`, 'Fresas de Acabamento', `${lbl} — Raio de canto`, '#14b8a6')
  ),
  t('fresa-chanfro-90', 'Fresa Chanfradora 90°', 'Fresas de Acabamento', 'Quebra de canto / chanfro 45°', '#22c55e'),
  t('fresa-chanfro-60', 'Fresa Chanfradora 60°', 'Fresas de Acabamento', 'Chanfro 60° / gravação', '#22c55e')
];
