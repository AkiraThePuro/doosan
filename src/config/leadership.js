// ============================================================================
// CONFIGURAÇÃO DO MODO LIDERANÇA — PERTO S.A. (DOOSAN CNC)
// [EDITE AQUI]: Cadastre, altere senhas ou adicione novos líderes aqui.
// ============================================================================

export const LEADERSHIP_ACCOUNTS = [
  {
    id: 'douglas',
    username: 'Douglas',
    pin: '15042',
    displayName: 'Líder Douglas',
    role: 'Líder de Usinagem CNC',
    unit: 'Perto S.A. • Gravataí / RS',
    initials: 'DG',
    accent: '#005ca9'
  },
  {
    id: 'henrique',
    username: 'Henrique',
    pin: '92524',
    displayName: 'Líder Henrique',
    role: 'Líder de Usinagem CNC',
    unit: 'Perto S.A. • Gravataí / RS',
    initials: 'HQ',
    accent: '#0284c7'
  }
];

// [EDITE AQUI]: Categorias de filtro da Auditoria Completa no Painel de Liderança
export const AUDIT_FILTERS = [
  { id: 'all', label: 'Tudo' },
  { id: 'deletions', label: 'Exclusões' },
  { id: 'turret', label: 'Torres' },
  { id: 'preset', label: 'Presets' },
  { id: 'catalog', label: 'Catálogo' },
  { id: 'program', label: 'Programa' },
  { id: 'security', label: 'Liderança' }
];

export const AUDIT_CATEGORY_LABELS = {
  turret: 'Torre CNC',
  preset: 'Preset / Receita',
  catalog: 'Catálogo',
  program: 'Programa / Config',
  security: 'Liderança / Turno'
};

// [EDITE AQUI]: Tags corporativas prontas que a Liderança pode atribuir aos operadores
export const DEFAULT_OPERATOR_TAGS = [
  'Programador',
  'Preparador CNC',
  'Mecânico',
  'Operador CNC',
  'Setup',
  'Inspetor de Qualidade'
];
