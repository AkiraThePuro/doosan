// ============================================================================
// CATÁLOGO PADRÃO DE FERRAMENTAS CNC — MÁQUINA DOOSAN
// [EDITE AQUI]: Adicione, renomeie ou remova ferramentas padrão da oficina.
// Você também pode cadastrar novas ferramentas direto pelo aplicativo!
// ============================================================================

export const TOOL_CATEGORIES = [
  'Fresamento',
  'Furação',
  'Rosqueamento',
  'Acabamento & Chanfro',
  'Mandrilamento',
  'Medição & Especial'
];

export const DEFAULT_TOOLS = [
  // --- FRESAMENTO ---
  {
    id: 'faceador-50',
    name: 'Cabeçote Faceador Ø50mm',
    category: 'Fresamento',
    defaultSpec: 'Ø50mm — Insertos intercambiáveis',
    color: '#f97316'
  },
  {
    id: 'faceador-63',
    name: 'Cabeçote Faceador Ø63mm',
    category: 'Fresamento',
    defaultSpec: 'Ø63mm — 5 insertos',
    color: '#f97316'
  },
  {
    id: 'faceador-80',
    name: 'Cabeçote Faceador Ø80mm',
    category: 'Fresamento',
    defaultSpec: 'Ø80mm — Faceamento pesado',
    color: '#f97316'
  },
  {
    id: 'fresa-topo-3',
    name: 'Fresa de Topo Ø3mm',
    category: 'Fresamento',
    defaultSpec: 'Ø3mm — Metal Duro 4 cortes',
    color: '#fb923c'
  },
  {
    id: 'fresa-topo-4',
    name: 'Fresa de Topo Ø4mm',
    category: 'Fresamento',
    defaultSpec: 'Ø4mm — Metal Duro 4 cortes',
    color: '#fb923c'
  },
  {
    id: 'fresa-topo-6',
    name: 'Fresa de Topo Ø6mm',
    category: 'Fresamento',
    defaultSpec: 'Ø6mm — Metal Duro 4 cortes',
    color: '#fb923c'
  },
  {
    id: 'fresa-topo-8',
    name: 'Fresa de Topo Ø8mm',
    category: 'Fresamento',
    defaultSpec: 'Ø8mm — Metal Duro 4 cortes',
    color: '#fb923c'
  },
  {
    id: 'fresa-topo-10',
    name: 'Fresa de Topo Ø10mm',
    category: 'Fresamento',
    defaultSpec: 'Ø10mm — Metal Duro 4 cortes',
    color: '#fb923c'
  },
  {
    id: 'fresa-topo-12',
    name: 'Fresa de Topo Ø12mm',
    category: 'Fresamento',
    defaultSpec: 'Ø12mm — Metal Duro 4 cortes',
    color: '#fb923c'
  },
  {
    id: 'fresa-topo-16',
    name: 'Fresa de Topo Ø16mm',
    category: 'Fresamento',
    defaultSpec: 'Ø16mm — Desbaste/Acabamento',
    color: '#fb923c'
  },
  {
    id: 'fresa-topo-20',
    name: 'Fresa de Topo Ø20mm',
    category: 'Fresamento',
    defaultSpec: 'Ø20mm — Desbaste pesado',
    color: '#fb923c'
  },
  {
    id: 'fresa-esferica-6',
    name: 'Fresa Esférica (Ball Nose) Ø6mm',
    category: 'Fresamento',
    defaultSpec: 'Ø6mm R3 — 2 cortes',
    color: '#f59e0b'
  },
  {
    id: 'fresa-esferica-10',
    name: 'Fresa Esférica (Ball Nose) Ø10mm',
    category: 'Fresamento',
    defaultSpec: 'Ø10mm R5 — 2 cortes',
    color: '#f59e0b'
  },
  {
    id: 'fresa-toroidal-12',
    name: 'Fresa Toroidal Ø12mm R1',
    category: 'Fresamento',
    defaultSpec: 'Ø12mm — Raio de canto R1',
    color: '#f59e0b'
  },
  {
    id: 'fresa-desbaste-16',
    name: 'Fresa de Desbaste (Quebra-Cavaco) Ø16mm',
    category: 'Fresamento',
    defaultSpec: 'Ø16mm — Dentada HSS/MD',
    color: '#ea580c'
  },
  {
    id: 'fresa-rasgo-t',
    name: 'Fresa para Rasgo T / Disco',
    category: 'Fresamento',
    defaultSpec: 'Rasgo chaveta / ranhura',
    color: '#ea580c'
  },

  // --- FURAÇÃO ---
  {
    id: 'broca-centro',
    name: 'Broca de Centro (Ponteamento)',
    category: 'Furação',
    defaultSpec: '90° / 60° — Guia inicial',
    color: '#38bdf8'
  },
  {
    id: 'broca-3-3',
    name: 'Broca Ø3,3mm (Pré-furo M4)',
    category: 'Furação',
    defaultSpec: 'Ø3,3mm — Metal Duro / HSS',
    color: '#3b82f6'
  },
  {
    id: 'broca-4-2',
    name: 'Broca Ø4,2mm (Pré-furo M5)',
    category: 'Furação',
    defaultSpec: 'Ø4,2mm — Metal Duro / HSS',
    color: '#3b82f6'
  },
  {
    id: 'broca-5-0',
    name: 'Broca Ø5,0mm (Pré-furo M6)',
    category: 'Furação',
    defaultSpec: 'Ø5,0mm — Metal Duro / HSS',
    color: '#3b82f6'
  },
  {
    id: 'broca-6-8',
    name: 'Broca Ø6,8mm (Pré-furo M8)',
    category: 'Furação',
    defaultSpec: 'Ø6,8mm — Metal Duro / HSS',
    color: '#3b82f6'
  },
  {
    id: 'broca-8-5',
    name: 'Broca Ø8,5mm (Pré-furo M10)',
    category: 'Furação',
    defaultSpec: 'Ø8,5mm — Metal Duro / HSS',
    color: '#3b82f6'
  },
  {
    id: 'broca-10-2',
    name: 'Broca Ø10,2mm (Pré-furo M12)',
    category: 'Furação',
    defaultSpec: 'Ø10,2mm — Metal Duro / HSS',
    color: '#3b82f6'
  },
  {
    id: 'broca-12-0',
    name: 'Broca Ø12,0mm',
    category: 'Furação',
    defaultSpec: 'Ø12,0mm — Refrigeração interna',
    color: '#2563eb'
  },
  {
    id: 'broca-inserto-20',
    name: 'Broca Intercambiável (Inserto) Ø20mm',
    category: 'Furação',
    defaultSpec: 'Ø20mm — 3xD com insertos',
    color: '#1d4ed8'
  },

  // --- ROSQUEAMENTO ---
  {
    id: 'macho-m4',
    name: 'Macho de Roscar M4',
    category: 'Rosqueamento',
    defaultSpec: 'M4 x 0,7 — Helicoidal / Reto',
    color: '#a855f7'
  },
  {
    id: 'macho-m5',
    name: 'Macho de Roscar M5',
    category: 'Rosqueamento',
    defaultSpec: 'M5 x 0,8 — Helicoidal / Reto',
    color: '#a855f7'
  },
  {
    id: 'macho-m6',
    name: 'Macho de Roscar M6',
    category: 'Rosqueamento',
    defaultSpec: 'M6 x 1,0 — Helicoidal / Reto',
    color: '#a855f7'
  },
  {
    id: 'macho-m8',
    name: 'Macho de Roscar M8',
    category: 'Rosqueamento',
    defaultSpec: 'M8 x 1,25 — Helicoidal / Reto',
    color: '#a855f7'
  },
  {
    id: 'macho-m10',
    name: 'Macho de Roscar M10',
    category: 'Rosqueamento',
    defaultSpec: 'M10 x 1,5 — Helicoidal / Reto',
    color: '#a855f7'
  },
  {
    id: 'macho-m12',
    name: 'Macho de Roscar M12',
    category: 'Rosqueamento',
    defaultSpec: 'M12 x 1,75 — Helicoidal / Reto',
    color: '#a855f7'
  },
  {
    id: 'fresa-rosca',
    name: 'Fresa de Rosca (Interpolação)',
    category: 'Rosqueamento',
    defaultSpec: 'Metal Duro — Rosca interpolada',
    color: '#9333ea'
  },

  // --- ACABAMENTO & CHANFRO ---
  {
    id: 'chanfrador-90',
    name: 'Fresa Chanfradora 90°',
    category: 'Acabamento & Chanfro',
    defaultSpec: '90° — Quebra de canto / escareio',
    color: '#10b981'
  },
  {
    id: 'escareador-90',
    name: 'Escareador 90°',
    category: 'Acabamento & Chanfro',
    defaultSpec: 'Rebaixo para parafuso escareado',
    color: '#10b981'
  },
  {
    id: 'alargador-h7',
    name: 'Alargador de Precisão H7',
    category: 'Acabamento & Chanfro',
    defaultSpec: 'Tolerância H7 — Informar Ø',
    color: '#14b8a6'
  },

  // --- MANDRILAMENTO ---
  {
    id: 'mandrilador-desbaste',
    name: 'Barra de Mandrilar (Desbaste)',
    category: 'Mandrilamento',
    defaultSpec: 'Ajustável — Furos internos',
    color: '#ec4899'
  },
  {
    id: 'mandrilador-acabamento',
    name: 'Cabeçote Mandrilador Micrométrico',
    category: 'Mandrilamento',
    defaultSpec: 'Ajuste 0,01mm — Acabamento fino',
    color: '#db2777'
  },

  // --- MEDIÇÃO & ESPECIAL ---
  {
    id: 'apalpador-3d',
    name: 'Apalpador 3D / Probe Renishaw',
    category: 'Medição & Especial',
    defaultSpec: 'Zeramento de peça (NÃO GIRAR)',
    color: '#eab308'
  },
  {
    id: 'gravador-cnc',
    name: 'Ponta de Gravação CNC',
    category: 'Medição & Especial',
    defaultSpec: '60° — Gravação de código/peça',
    color: '#06b6d4'
  }
];
