// ============================================================================
// CHAVES LIGA / DESLIGA DE FUNCIONALIDADES (FEATURE FLAGS)
// [EDITE AQUI]: Mude para true ou false para ativar/desativar recursos
// sem precisar apagar nenhuma linha de código.
// ============================================================================

export const DEFAULT_FEATURES = {
  // [EDITE AQUI]: Exibe aba de Presets (peças e ferramentas necessárias)
  enablePresets: true,

  // [EDITE AQUI]: Exibe e registra o histórico de trocas de ferramentas
  enableHistory: true,

  // [EDITE AQUI]: Permite trocar ferramentas entre duas torres (ex: T5 <-> T12) em 1 clique
  enableTurretSwap: true,

  // [EDITE AQUI]: Exibe seletor de status da ferramenta (OK / Desgastada / Trocar)
  enableWearStatus: true,

  // [EDITE AQUI]: Permite alternar entre visualização em Grade (2 colunas) e Lista compacta
  enableViewModeToggle: true,

  // [EDITE AQUI]: Exibe campo de corretor/offset (H/D) e observações da torre
  enableOffsetFields: true,

  // [EDITE AQUI]: Exibe botão discreto "Instalar" no topo quando o navegador permitir PWA
  enableInstallPrompt: true,

  // [EDITE AQUI]: Exibe visualizador de logs/erros no Painel de Controle do Dono
  enableDiagnosticsLogs: true
};

// [EDITE AQUI]: Descrição amigável exibida no Painel de Controle do Dono
export const FEATURE_METADATA = [
  {
    key: 'enablePresets',
    title: 'Aba Presets de Peças',
    description: 'Salva receitas de peças com ferramentas do catálogo ou manuais.'
  },
  {
    key: 'enableHistory',
    title: 'Histórico de Trocas',
    description: 'Salva automaticamente quem entrou ou saiu de cada torre.'
  },
  {
    key: 'enableTurretSwap',
    title: 'Troca Rápida entre Torres (Swap)',
    description: 'Permite inverter duas torres (ex: T4 ↔ T18) sem redigitar.'
  },
  {
    key: 'enableWearStatus',
    title: 'Controle de Desgaste / Status',
    description: 'Marca ferramentas como OK, Desgastada ou Trocar.'
  },
  {
    key: 'enableViewModeToggle',
    title: 'Alternar Grade / Lista',
    description: 'Botão para ver as torres em blocos ou lista compacta.'
  },
  {
    key: 'enableOffsetFields',
    title: 'Campos de Corretor (H/D) e Notas',
    description: 'Exibe campos extras de corretor e observações da oficina.'
  },
  {
    key: 'enableInstallPrompt',
    title: 'Botão Instalar no Celular (PWA)',
    description: 'Mostra atalho discreto para instalar o app na tela inicial.'
  },
  {
    key: 'enableDiagnosticsLogs',
    title: 'Visualizador de Logs e Erros',
    description: 'Permite inspecionar eventos e erros direto pelo celular.'
  }
];
