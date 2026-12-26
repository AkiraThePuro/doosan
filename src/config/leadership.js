// ============================================================================
// CONFIGURAÇÃO DE PERFIS NETFLIX, PERMISSÕES E AUDITORIA — DOOSAN (PERTO S.A.)
// [EDITE AQUI]: Perfis padrão locais (usados offline antes da 1ª sincronização
// com o M&M Desktop). Assim que conectar ao M&M, os perfis criados lá
// substituem e atualizam esta lista automaticamente!
// ============================================================================

export const MACHINE_ID = 'doosan';

export const DEFAULT_PROFILES = [
  {
    id: 'douglas',
    name: 'Douglas',
    username: 'Douglas',
    displayName: 'Líder Douglas',
    role: 'Líder de Usinagem CNC',
    unit: 'Perto S.A. • Gravataí / RS',
    pin: '15042',
    initials: 'DG',
    color: '#005ca9',
    isMaster: true,
    machines: ['doosan', 'haas-1', 'haas-2', 'haas-3'],
    permissions: {
      managePresets: true,
      manageWear: true,
      manageTurrets: true,
      manageTags: true,
      viewAudit: true,
      manageBackup: true,
      manageProfiles: true
    }
  },
  {
    id: 'henrique',
    name: 'Henrique',
    username: 'Henrique',
    displayName: 'Líder Henrique',
    role: 'Líder de Usinagem CNC',
    unit: 'Perto S.A. • Gravataí / RS',
    pin: '92524',
    initials: 'HQ',
    color: '#0284c7',
    isMaster: true,
    machines: ['doosan', 'haas-1', 'haas-2', 'haas-3'],
    permissions: {
      managePresets: true,
      manageWear: true,
      manageTurrets: true,
      manageTags: true,
      viewAudit: true,
      manageBackup: true,
      manageProfiles: true
    }
  },
  {
    id: 'manutencao',
    name: 'Manutenção',
    username: 'Manutenção',
    displayName: 'Equipe Manutenção',
    role: 'Manutenção Mecânica / Elétrica',
    unit: 'Perto S.A. • Gravataí / RS',
    pin: '30001',
    initials: 'MN',
    color: '#f97316',
    isMaster: false,
    machines: ['doosan', 'haas-1', 'haas-2', 'haas-3'],
    permissions: {
      managePresets: false,
      manageWear: true,
      manageTurrets: true,
      manageTags: false,
      viewAudit: true,
      manageBackup: false,
      manageProfiles: false
    }
  },
  {
    id: 'ti',
    name: 'TI',
    username: 'TI',
    displayName: 'Equipe TI',
    role: 'Tecnologia da Informação',
    unit: 'Perto S.A. • Gravataí / RS',
    pin: '40001',
    initials: 'TI',
    color: '#10b981',
    isMaster: false,
    machines: ['doosan', 'haas-1', 'haas-2', 'haas-3'],
    permissions: {
      managePresets: false,
      manageWear: false,
      manageTurrets: false,
      manageTags: false,
      viewAudit: true,
      manageBackup: true,
      manageProfiles: false
    }
  }
];

export const LEADERSHIP_ACCOUNTS = DEFAULT_PROFILES;

export const PERMISSION_LABELS = {
  managePresets: 'Presets',
  manageWear: 'Desgaste',
  manageTurrets: 'Torres',
  manageTags: 'Tags',
  viewAudit: 'Auditoria',
  manageBackup: 'Backups'
};

// [EDITE AQUI]: Categorias de filtro da Auditoria Completa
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
