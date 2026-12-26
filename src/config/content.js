// ============================================================================
// CENTRAL DE TEXTOS, RÓTULOS E LIMITES — DOOSAN T1–T50
// [EDITE AQUI]: Altere textos, títulos, limites ou presets em um só lugar.
// ============================================================================

export const APP_CONTENT = {
  // [EDITE AQUI]: Identidade corporativa (Perto S.A. + Doosan)
  companyName: 'Perto S.A.',
  companyTagline: 'Tecnologia para Bancos e Varejo • Grupo Digicon',
  appName: 'Doosan',
  appBadge: 'T1–T50',
  appSubtitle: 'Magazine de Ferramentas CNC',
  defaultAccentColor: '#f97316',
  backupFilePrefix: 'perto-doosan-backup',

  // [EDITE AQUI]: Quantidade inicial de torres no 1º acesso (pode adicionar/deletar no app)
  totalTurrets: 50,
  turretPrefix: 'T',

  // [EDITE AQUI]: Limites de segurança do armazenamento local
  maxHistoryItems: 200,
  maxBackupBytes: 2 * 1024 * 1024, // 2 MB

  // [EDITE AQUI]: Nomes das abas da barra inferior / barra lateral do tablet
  tabs: [
    { id: 'turrets', label: 'Torres', icon: 'grid' },
    { id: 'presets', label: 'Presets', icon: 'layers' },
    { id: 'catalog', label: 'Catálogo', icon: 'wrench' },
    { id: 'history', label: 'Histórico', icon: 'clock' },
    { id: 'leadership', label: 'Liderança', icon: 'shield' },
    { id: 'owner', label: 'Controle', icon: 'sliders' }
  ],

  // [EDITE AQUI]: Rótulos de status das ferramentas na torre
  statuses: {
    ok: { label: 'OK / Pronta', short: 'OK' },
    warn: { label: 'Desgastada', short: 'Atenção' },
    danger: { label: 'Trocar / Quebrada', short: 'Trocar' },
    empty: { label: 'Vazia', short: 'Vazia' }
  },

  // [EDITE AQUI]: Rótulos das ações registradas no histórico
  historyActions: {
    mounted: 'Montada',
    updated: 'Atualizada',
    cleared: 'Esvaziada',
    swapped: 'Trocada (Swap)',
    turret_added: 'Torre Criada',
    turret_deleted: 'Torre Excluída'
  },

  // [EDITE AQUI]: Filtros rápidos da tela de torres
  filters: {
    all: 'Todas',
    occupied: 'Ocupadas',
    empty: 'Vazias',
    alert: 'Atenção'
  },

  // [EDITE AQUI]: Textos de botões e mensagens do sistema
  labels: {
    installBtn: 'Instalar',
    searchPlaceholder: 'Buscar torre (ex: T12) ou ferramenta (ex: broca, M8)...',
    catalogSearchPlaceholder: 'Filtrar ferramentas do catálogo...',
    emptyTurretText: 'Sem ferramenta',
    emptyTurretHint: 'Toque para escolher ferramenta',
    saveBtn: 'Salvar na Torre',
    clearTurretBtn: 'Esvaziar Torre',
    swapBtn: 'Trocar',
    swapOffsetNote: 'Corretores H/D permanecem fixos em cada torre física.',
    cancelBtn: 'Cancelar',
    addToolBtn: 'Nova Ferramenta',
    exportBackupBtn: 'Exportar Backup (.json)',
    importBackupBtn: 'Importar Backup (.json)',
    restoreDefaultToolsBtn: 'Restaurar Catálogo Padrão',
    clearCacheBtn: 'Limpar Cache Offline',
    resetThemeBtn: 'Resetar Cores Padrão',
    exportLogsBtn: 'Exportar Logs',
    offlineNotice: 'Modo Offline ativo — seus dados continuam salvando localmente.',
    updateNotice: 'Nova versão do aplicativo pronta.',
    updateAction: 'Atualizar'
  },

  // [EDITE AQUI]: Presets de cor de destaque disponíveis no Painel do Dono
  accentPresets: [
    { name: 'Laranja Doosan', primary: '#f97316', hover: '#fb923c' },
    { name: 'Azul Perto', primary: '#005ca9', hover: '#0284c7' },
    { name: 'Azul Usinagem', primary: '#3b82f6', hover: '#60a5fa' },
    { name: 'Verde CNC', primary: '#10b981', hover: '#34d399' },
    { name: 'Amarelo Alerta', primary: '#eab308', hover: '#facc15' },
    { name: 'Vermelho Aço', primary: '#ef4444', hover: '#f87171' }
  ],

  // [EDITE AQUI]: Dados de Transparência e Código Aberto (para auditoria de superiores/TI)
  openSource: {
    license: 'MIT (Código Aberto)',
    // [EDITE AQUI]: Link público do repositório no GitHub (Auditoria Open Source)
    repoUrl: 'https://github.com/AkiraThePuro/doosan',
    securityFacts: [
      'Código-fonte 100% aberto, legível e auditável (Licença MIT).',
      'Zero dependências externas em produção (dependencies: {}).',
      'Zero envio de dados para servidores externos na internet — sem rastreadores ou telemetria.',
      'Sincronização opcional 100% local (Wi-Fi/LAN) exclusivamente com o PC MetalMaker (M&M) da fábrica.'
    ]
  }
};
