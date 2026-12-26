// ============================================================================
// CATÁLOGO COMPLETO DE FERRAMENTAS DE USINAGEM & FURAÇÃO — MÁQUINA DOOSAN
// [EDITE AQUI]: Adicione, renomeie ou personalize ferramentas padrão da oficina.
// Você também pode cadastrar novas ferramentas direto pelo aplicativo!
// ============================================================================

export const CATALOG_SCHEMA_VERSION = 2;

export const TOOL_CATEGORIES = [
  'Faceamento & Desbaste',
  'Fresas de Topo',
  'Fresas Especiais & Canais',
  'Furação (Brocas)',
  'Furação Pesada (Insertos)',
  'Rosqueamento',
  'Alargamento & Chanfro',
  'Mandrilamento',
  'Medição & Especiais'
];

// [LÓGICA]: Helper compacto para manter o catálogo limpo, legível e fácil de editar
const t = (id, name, category, defaultSpec, color) => ({ id, name, category, defaultSpec, color });

export const DEFAULT_TOOLS = [
  // --- 1. FACEAMENTO & DESBASTE ---
  t('faceador-40', 'Cabeçote Faceador 45° Ø40mm', 'Faceamento & Desbaste', 'Ø40mm — Insertos octogonais/45°', '#f97316'),
  t('faceador-50', 'Cabeçote Faceador 45° Ø50mm', 'Faceamento & Desbaste', 'Ø50mm — Insertos intercambiáveis', '#f97316'),
  t('faceador-63', 'Cabeçote Faceador 45° Ø63mm', 'Faceamento & Desbaste', 'Ø63mm — 5 insertos', '#f97316'),
  t('faceador-80', 'Cabeçote Faceador 45° Ø80mm', 'Faceamento & Desbaste', 'Ø80mm — Faceamento pesado', '#f97316'),
  t('faceador-100', 'Cabeçote Faceador 45° Ø100mm', 'Faceamento & Desbaste', 'Ø100mm — Alta remoção', '#f97316'),
  t('faceador-125', 'Cabeçote Faceador 45° Ø125mm', 'Faceamento & Desbaste', 'Ø125mm — Grandes superfícies', '#f97316'),
  t('esquadrejador-25', 'Fresa Esquadrejadora 90° Ø25mm', 'Faceamento & Desbaste', 'Ø25mm — Insertos APMT/APKT', '#ea580c'),
  t('esquadrejador-32', 'Fresa Esquadrejadora 90° Ø32mm', 'Faceamento & Desbaste', 'Ø32mm — Canto vivo 90°', '#ea580c'),
  t('esquadrejador-40', 'Fresa Esquadrejadora 90° Ø40mm', 'Faceamento & Desbaste', 'Ø40mm — Canto vivo 90°', '#ea580c'),
  t('esquadrejador-50', 'Fresa Esquadrejadora 90° Ø50mm', 'Faceamento & Desbaste', 'Ø50mm — Esquadrejamento pesado', '#ea580c'),
  t('esquadrejador-63', 'Fresa Esquadrejadora 90° Ø63mm', 'Faceamento & Desbaste', 'Ø63mm — Esquadrejamento pesado', '#ea580c'),
  t('high-feed-20', 'Fresa Alto Avanço (High Feed) Ø20mm', 'Faceamento & Desbaste', 'Ø20mm — Desbaste rápido baixo ap', '#c2410c'),
  t('high-feed-32', 'Fresa Alto Avanço (High Feed) Ø32mm', 'Faceamento & Desbaste', 'Ø32mm — Desbaste rápido baixo ap', '#c2410c'),
  t('high-feed-50', 'Fresa Alto Avanço (High Feed) Ø50mm', 'Faceamento & Desbaste', 'Ø50mm — Alta taxa de cavaco', '#c2410c'),
  t('fresa-desbaste-10', 'Fresa de Desbaste (Quebra-Cavaco) Ø10mm', 'Faceamento & Desbaste', 'Ø10mm — Perfil dentado MD/HSS', '#ea580c'),
  t('fresa-desbaste-12', 'Fresa de Desbaste (Quebra-Cavaco) Ø12mm', 'Faceamento & Desbaste', 'Ø12mm — Perfil dentado MD/HSS', '#ea580c'),
  t('fresa-desbaste-16', 'Fresa de Desbaste (Quebra-Cavaco) Ø16mm', 'Faceamento & Desbaste', 'Ø16mm — Perfil dentado MD/HSS', '#ea580c'),
  t('fresa-desbaste-20', 'Fresa de Desbaste (Quebra-Cavaco) Ø20mm', 'Faceamento & Desbaste', 'Ø20mm — Desbaste pesado', '#ea580c'),
  t('fresa-abacaxi-32', 'Fresa Helicoidal (Abacaxi / Porcupine) Ø32mm', 'Faceamento & Desbaste', 'Ø32mm — Múltiplos insertos laterais', '#c2410c'),

  // --- 2. FRESAS DE TOPO ---
  t('fresa-topo-1', 'Fresa de Topo Reto Ø1mm', 'Fresas de Topo', 'Ø1mm — Metal Duro microusinagem', '#fb923c'),
  t('fresa-topo-2', 'Fresa de Topo Reto Ø2mm', 'Fresas de Topo', 'Ø2mm — Metal Duro 2/4 cortes', '#fb923c'),
  t('fresa-topo-3', 'Fresa de Topo Reto Ø3mm', 'Fresas de Topo', 'Ø3mm — Metal Duro 4 cortes', '#fb923c'),
  t('fresa-topo-4', 'Fresa de Topo Reto Ø4mm', 'Fresas de Topo', 'Ø4mm — Metal Duro 4 cortes', '#fb923c'),
  t('fresa-topo-5', 'Fresa de Topo Reto Ø5mm', 'Fresas de Topo', 'Ø5mm — Metal Duro 4 cortes', '#fb923c'),
  t('fresa-topo-6', 'Fresa de Topo Reto Ø6mm', 'Fresas de Topo', 'Ø6mm — Metal Duro 4 cortes', '#fb923c'),
  t('fresa-topo-8', 'Fresa de Topo Reto Ø8mm', 'Fresas de Topo', 'Ø8mm — Metal Duro 4 cortes', '#fb923c'),
  t('fresa-topo-10', 'Fresa de Topo Reto Ø10mm', 'Fresas de Topo', 'Ø10mm — Metal Duro 4 cortes', '#fb923c'),
  t('fresa-topo-12', 'Fresa de Topo Reto Ø12mm', 'Fresas de Topo', 'Ø12mm — Metal Duro 4 cortes', '#fb923c'),
  t('fresa-topo-14', 'Fresa de Topo Reto Ø14mm', 'Fresas de Topo', 'Ø14mm — Metal Duro 4 cortes', '#fb923c'),
  t('fresa-topo-16', 'Fresa de Topo Reto Ø16mm', 'Fresas de Topo', 'Ø16mm — Metal Duro 4/5 cortes', '#fb923c'),
  t('fresa-topo-20', 'Fresa de Topo Reto Ø20mm', 'Fresas de Topo', 'Ø20mm — Metal Duro 4/5 cortes', '#fb923c'),
  t('fresa-alu-6', 'Fresa para Alumínio (Polida/DLC) Ø6mm', 'Fresas de Topo', 'Ø6mm — 3 cortes hélice 45°', '#fdba74'),
  t('fresa-alu-10', 'Fresa para Alumínio (Polida/DLC) Ø10mm', 'Fresas de Topo', 'Ø10mm — 3 cortes hélice 45°', '#fdba74'),
  t('fresa-alu-12', 'Fresa para Alumínio (Polida/DLC) Ø12mm', 'Fresas de Topo', 'Ø12mm — 3 cortes hélice 45°', '#fdba74'),
  t('fresa-longa-6', 'Fresa Pescoço Longo (Long Reach) Ø6mm', 'Fresas de Topo', 'Ø6mm — Cavidades profundas', '#f59e0b'),
  t('fresa-longa-10', 'Fresa Pescoço Longo (Long Reach) Ø10mm', 'Fresas de Topo', 'Ø10mm — Cavidades profundas', '#f59e0b'),
  t('fresa-esferica-3', 'Fresa Esférica (Ball Nose) Ø3mm', 'Fresas de Topo', 'Ø3mm R1,5 — 2 cortes 3D', '#f59e0b'),
  t('fresa-esferica-6', 'Fresa Esférica (Ball Nose) Ø6mm', 'Fresas de Topo', 'Ø6mm R3 — Acabamento 3D', '#f59e0b'),
  t('fresa-esferica-8', 'Fresa Esférica (Ball Nose) Ø8mm', 'Fresas de Topo', 'Ø8mm R4 — Acabamento 3D', '#f59e0b'),
  t('fresa-esferica-10', 'Fresa Esférica (Ball Nose) Ø10mm', 'Fresas de Topo', 'Ø10mm R5 — Acabamento 3D', '#f59e0b'),
  t('fresa-esferica-12', 'Fresa Esférica (Ball Nose) Ø12mm', 'Fresas de Topo', 'Ø12mm R6 — Acabamento 3D', '#f59e0b'),
  t('fresa-toroidal-8', 'Fresa Toroidal (Bull Nose) Ø8mm R1', 'Fresas de Topo', 'Ø8mm — Raio de canto R1', '#d97706'),
  t('fresa-toroidal-10', 'Fresa Toroidal (Bull Nose) Ø10mm R1', 'Fresas de Topo', 'Ø10mm — Raio de canto R1', '#d97706'),
  t('fresa-toroidal-12', 'Fresa Toroidal (Bull Nose) Ø12mm R1', 'Fresas de Topo', 'Ø12mm — Raio de canto R1', '#d97706'),
  t('fresa-toroidal-16', 'Fresa Toroidal (Bull Nose) Ø16mm R2', 'Fresas de Topo', 'Ø16mm — Raio de canto R2', '#d97706'),
  t('fresa-conica-molde', 'Fresa Cônica para Moldes (Tapered)', 'Fresas de Topo', 'Ângulo 1° a 5° — Paredes inclinadas', '#d97706'),

  // --- 3. FRESAS ESPECIAIS & CANAIS ---
  t('fresa-rasgo-t', 'Fresa para Rasgo T (T-Slot)', 'Fresas Especiais & Canais', 'Rasgo T padrão M8/M10/M12', '#f43f5e'),
  t('fresa-disco-serra', 'Fresa Disco / Serra Circular (Slitting Saw)', 'Fresas Especiais & Canais', 'Corte de canal estreito / fenda', '#f43f5e'),
  t('fresa-rabo-andorinha', 'Fresa Rabo de Andorinha (Dovetail 45°/60°)', 'Fresas Especiais & Canais', 'Guia prismática / trava', '#e11d48'),
  t('fresa-lollipop', 'Fresa Lollipop (Undercut / 5 Eixos)', 'Fresas Especiais & Canais', 'Esfera 270° — Rebarbação/Undercut', '#e11d48'),
  t('fresa-raio-concavo', 'Fresa Raio Côncavo (Corner Rounding)', 'Fresas Especiais & Canais', 'Arredondamento de aresta externa', '#fb7185'),
  t('fresa-woodruff', 'Fresa Woodruff (Chaveta Meia-Lua)', 'Fresas Especiais & Canais', 'Canal de chaveta semicircular', '#fb7185'),

  // --- 4. FURAÇÃO (BROCAS) ---
  t('broca-centro', 'Broca de Centro 60° (Ponteamento)', 'Furação (Brocas)', 'Nº 1 / 2 / 3 — Guia inicial', '#38bdf8'),
  t('spot-drill-90', 'Broca de Pontear (Spot Drill) 90°', 'Furação (Brocas)', '90° Metal Duro — Pontear + chanfrar', '#38bdf8'),
  t('spot-drill-120', 'Broca de Pontear (Spot Drill) 120°', 'Furação (Brocas)', '120° Metal Duro — Guia para broca MD', '#38bdf8'),
  t('broca-2-0', 'Broca Helicoidal Ø2,0mm', 'Furação (Brocas)', 'Ø2,0mm — Metal Duro / HSS-Co', '#3b82f6'),
  t('broca-2-5', 'Broca Ø2,5mm (Pré-furo M3)', 'Furação (Brocas)', 'Ø2,5mm — Metal Duro / HSS-Co', '#3b82f6'),
  t('broca-3-0', 'Broca Helicoidal Ø3,0mm', 'Furação (Brocas)', 'Ø3,0mm — Metal Duro / HSS-Co', '#3b82f6'),
  t('broca-3-3', 'Broca Ø3,3mm (Pré-furo M4)', 'Furação (Brocas)', 'Ø3,3mm — Metal Duro / HSS-Co', '#3b82f6'),
  t('broca-4-0', 'Broca Helicoidal Ø4,0mm', 'Furação (Brocas)', 'Ø4,0mm — Metal Duro / HSS-Co', '#3b82f6'),
  t('broca-4-2', 'Broca Ø4,2mm (Pré-furo M5)', 'Furação (Brocas)', 'Ø4,2mm — Metal Duro / HSS-Co', '#3b82f6'),
  t('broca-5-0', 'Broca Ø5,0mm (Pré-furo M6)', 'Furação (Brocas)', 'Ø5,0mm — Metal Duro / HSS-Co', '#3b82f6'),
  t('broca-6-0', 'Broca Helicoidal Ø6,0mm', 'Furação (Brocas)', 'Ø6,0mm — Metal Duro / HSS-Co', '#3b82f6'),
  t('broca-6-8', 'Broca Ø6,8mm (Pré-furo M8)', 'Furação (Brocas)', 'Ø6,8mm — Metal Duro / HSS-Co', '#3b82f6'),
  t('broca-8-0', 'Broca Helicoidal Ø8,0mm', 'Furação (Brocas)', 'Ø8,0mm — Metal Duro / HSS-Co', '#3b82f6'),
  t('broca-8-5', 'Broca Ø8,5mm (Pré-furo M10)', 'Furação (Brocas)', 'Ø8,5mm — Metal Duro / HSS-Co', '#3b82f6'),
  t('broca-10-0', 'Broca Helicoidal Ø10,0mm', 'Furação (Brocas)', 'Ø10,0mm — Metal Duro / HSS-Co', '#2563eb'),
  t('broca-10-2', 'Broca Ø10,2mm (Pré-furo M12)', 'Furação (Brocas)', 'Ø10,2mm — Metal Duro / HSS-Co', '#2563eb'),
  t('broca-12-0', 'Broca Helicoidal Ø12,0mm', 'Furação (Brocas)', 'Ø12,0mm — Refrigeração interna', '#2563eb'),
  t('broca-14-0', 'Broca Ø14,0mm (Pré-furo M16)', 'Furação (Brocas)', 'Ø14,0mm — Metal Duro / HSS', '#2563eb'),
  t('broca-md-5xd', 'Broca Metal Duro Refrig. Interna (5xD / 8xD)', 'Furação (Brocas)', 'Alta velocidade — Informar Ø', '#1d4ed8'),
  t('broca-canhao', 'Broca Furo Profundo / Canhão (12xD–20xD)', 'Furação (Brocas)', 'Furação profunda com pré-guia', '#1d4ed8'),
  t('broca-escalonada', 'Broca Escalonada (Step Drill)', 'Furação (Brocas)', 'Furo + rebaixo em uma passada', '#0284c7'),

  // --- 5. FURAÇÃO PESADA (INSERTOS) ---
  t('broca-inserto-16', 'Broca Intercambiável (U-Drill) Ø16mm', 'Furação Pesada (Insertos)', 'Ø16mm — 3xD/4xD com insertos', '#0369a1'),
  t('broca-inserto-20', 'Broca Intercambiável (U-Drill) Ø20mm', 'Furação Pesada (Insertos)', 'Ø20mm — 3xD/4xD com insertos', '#0369a1'),
  t('broca-inserto-25', 'Broca Intercambiável (U-Drill) Ø25mm', 'Furação Pesada (Insertos)', 'Ø25mm — 3xD/4xD com insertos', '#0369a1'),
  t('broca-inserto-30', 'Broca Intercambiável (U-Drill) Ø30mm', 'Furação Pesada (Insertos)', 'Ø30mm — 3xD com insertos', '#0369a1'),
  t('broca-inserto-32', 'Broca Intercambiável (U-Drill) Ø32mm', 'Furação Pesada (Insertos)', 'Ø32mm — 3xD com insertos', '#0369a1'),
  t('broca-inserto-40', 'Broca Intercambiável (U-Drill) Ø40mm', 'Furação Pesada (Insertos)', 'Ø40mm — Furação pesada', '#0369a1'),
  t('broca-inserto-50', 'Broca Intercambiável (U-Drill) Ø50mm', 'Furação Pesada (Insertos)', 'Ø50mm — Furação pesada', '#0369a1'),
  t('broca-ponta-intercambiavel', 'Broca Ponta Intercambiável (Sumocham / 870)', 'Furação Pesada (Insertos)', 'Cabeça trocável MD — Ø12 a Ø25mm', '#0284c7'),
  t('broca-trepanacao', 'Broca de Trepanação / Serra Copo CNC', 'Furação Pesada (Insertos)', 'Furos grandes removendo núcleo', '#0284c7'),

  // --- 6. ROSQUEAMENTO ---
  t('macho-m3', 'Macho de Roscar M3 (Helicoidal)', 'Rosqueamento', 'M3 x 0,5 — Furo cego/passante', '#a855f7'),
  t('macho-m4', 'Macho de Roscar M4 (Helicoidal)', 'Rosqueamento', 'M4 x 0,7 — Furo cego/passante', '#a855f7'),
  t('macho-m5', 'Macho de Roscar M5 (Helicoidal)', 'Rosqueamento', 'M5 x 0,8 — Furo cego/passante', '#a855f7'),
  t('macho-m6', 'Macho de Roscar M6 (Helicoidal)', 'Rosqueamento', 'M6 x 1,0 — Furo cego/passante', '#a855f7'),
  t('macho-m8', 'Macho de Roscar M8 (Helicoidal)', 'Rosqueamento', 'M8 x 1,25 — Furo cego/passante', '#a855f7'),
  t('macho-m10', 'Macho de Roscar M10 (Helicoidal)', 'Rosqueamento', 'M10 x 1,5 — Furo cego/passante', '#a855f7'),
  t('macho-m12', 'Macho de Roscar M12 (Helicoidal)', 'Rosqueamento', 'M12 x 1,75 — Furo cego/passante', '#a855f7'),
  t('macho-m14', 'Macho de Roscar M14 (Helicoidal)', 'Rosqueamento', 'M14 x 2,0 — Furo cego/passante', '#a855f7'),
  t('macho-m16', 'Macho de Roscar M16 (Helicoidal)', 'Rosqueamento', 'M16 x 2,0 — Furo cego/passante', '#a855f7'),
  t('macho-m20', 'Macho de Roscar M20 (Helicoidal)', 'Rosqueamento', 'M20 x 2,5 — Rosca pesada', '#a855f7'),
  t('macho-gun-tap', 'Macho Ponta Helicoidal (Gun Tap — Passante)', 'Rosqueamento', 'Empurra cavaco à frente — Informar M', '#9333ea'),
  t('macho-laminador', 'Macho Laminador (Forming Tap — Sem Cavaco)', 'Rosqueamento', 'Conformação a frio — Informar M', '#9333ea'),
  t('macho-polegada', 'Macho Rosca Polegada / Tubo (UNC/UNF/BSP/NPT)', 'Rosqueamento', 'Informar passo/norma', '#7e22ce'),
  t('fresa-rosca', 'Fresa de Rosca (Thread Mill Multi-Filete)', 'Rosqueamento', 'Interpolação helicoidal MD', '#7e22ce'),
  t('fresa-rosca-simples', 'Fresa de Rosca Ponta Única (Single Profile)', 'Rosqueamento', 'Vários passos — Interpolação', '#7e22ce'),

  // --- 7. ALARGAMENTO & CHANFRO ---
  t('alargador-6', 'Alargador de Precisão H7 Ø6mm', 'Alargamento & Chanfro', 'Ø6mm H7 — Metal Duro / HSS', '#10b981'),
  t('alargador-8', 'Alargador de Precisão H7 Ø8mm', 'Alargamento & Chanfro', 'Ø8mm H7 — Metal Duro / HSS', '#10b981'),
  t('alargador-10', 'Alargador de Precisão H7 Ø10mm', 'Alargamento & Chanfro', 'Ø10mm H7 — Metal Duro / HSS', '#10b981'),
  t('alargador-12', 'Alargador de Precisão H7 Ø12mm', 'Alargamento & Chanfro', 'Ø12mm H7 — Metal Duro / HSS', '#10b981'),
  t('alargador-h7', 'Alargador de Precisão H7 (Outros Ø)', 'Alargamento & Chanfro', 'Tolerância H7 — Informar Ø', '#14b8a6'),
  t('alargador-conico', 'Alargador Cônico (Pino Cônico 1:50)', 'Alargamento & Chanfro', 'Furos cônicos de precisão', '#14b8a6'),
  t('chanfrador-90', 'Fresa Chanfradora 90° (45°/lado)', 'Alargamento & Chanfro', 'Quebra de canto e chanfro', '#22c55e'),
  t('chanfrador-60', 'Fresa Chanfradora 60°', 'Alargamento & Chanfro', 'Chanfro 60° / gravação', '#22c55e'),
  t('escareador-90', 'Escareador 90° (Cabeça Chata)', 'Alargamento & Chanfro', 'Rebaixo para parafuso escareado', '#22c55e'),
  t('rebaixador-allen', 'Rebaixador Cilíndrico (Counterbore Allen)', 'Alargamento & Chanfro', 'Alojamento parafuso Allen M4–M16', '#16a34a'),
  t('chanfrador-reverso', 'Chanfrador Reverso / Traseiro (Back Chamfer)', 'Alargamento & Chanfro', 'Rebarbação da face inferior do furo', '#16a34a'),
  t('escova-rebarba', 'Escova Abrasiva de Rebarbação CNC', 'Alargamento & Chanfro', 'Nylon/SiC — Acabamento de bordas', '#059669'),

  // --- 8. MANDRILAMENTO ---
  t('mandrilador-desbaste', 'Barra de Mandrilar de Desbaste (Gêmea)', 'Mandrilamento', 'Duplo inserto balanceado — Furos', '#ec4899'),
  t('mandrilador-acabamento', 'Cabeçote Mandrilador Micrométrico (0,01mm)', 'Mandrilamento', 'Ajuste fino IT6/IT7 — Acabamento', '#db2777'),
  t('mandrilador-antivibra', 'Barra de Mandrilar Antivibratória (Furo Longo)', 'Mandrilamento', 'Haste MD/amortecida > 5xD', '#be185d'),
  t('cabecote-facear-radial', 'Cabeçote Mandrilador / Faceador Radial', 'Mandrilamento', 'Canais internos e faceamento radial', '#be185d'),

  // --- 9. MEDIÇÃO & ESPECIAIS ---
  t('apalpador-3d', 'Apalpador 3D / Probe de Peça (Renishaw/Blum)', 'Medição & Especiais', 'Zeramento e medição (NÃO GIRAR)', '#eab308'),
  t('gravador-cnc', 'Ponta de Gravação CNC (60°/90°)', 'Medição & Especiais', 'Gravação de código/lote na peça', '#06b6d4'),
  t('roletador-brunidor', 'Ferramenta de Roletamento / Brunimento', 'Medição & Especiais', 'Espelhamento interno por pressão', '#06b6d4'),
  t('brochador-rotativo', 'Brochador Rotativo CNC (Sextavado/Quadrado)', 'Medição & Especiais', 'Usinagem de perfil sextavado interno', '#0891b2'),
  t('cabecote-angular-90', 'Cabeçote Angular 90° (Aggregate Head)', 'Medição & Especiais', 'Usinagem lateral sem girar peça', '#ca8a04'),
  t('ventoinha-cavaco', 'Ventoinha Limpadora de Cavacos (Chip Fan)', 'Medição & Especiais', 'Limpeza automática de peça/mesa', '#0891b2')
];
