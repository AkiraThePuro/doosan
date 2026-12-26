# Doosan T1–T50 — Controle de Ferramentas CNC (Open Source)

Aplicativo **PWA instalável** (celular Android, iPhone, Tablet Android e iPad), **100% Open Source (Licença MIT)** e **100% Offline-First** para visualizar e organizar qual ferramenta está montada em cada uma das **50 torres (`T1` a `T50`)** da máquina CNC Doosan.

---

## Segurança e Transparência para Superiores e TI
Este projeto foi desenhado para ser **auditável em poucos minutos**:
- **Código 100% aberto e legível** (HTML5, CSS3 e JavaScript puro em `src/`).
- **Zero dependências externas em produção** (`"dependencies": {}` no `package.json`).
- **Zero servidores, zero envio de dados, zero telemetria, zero cookies e zero rastreadores.**
- **Sandbox nativa do navegador:** não acessa arquivos do aparelho, câmera, microfone, contatos ou rede corporativa.
- Leia o roteiro completo de verificação em **[SEGURANCA_E_AUDITORIA.md](./SEGURANCA_E_AUDITORIA.md)**.

---

## Recursos Principais
- **Painel das 50 Torres (`T1`–`T50`):** busca instantânea por torre ou ferramenta, filtros rápidos e visualização em Grade ou Lista.
- **Port Nativo para Celular e Tablet:**
  - **Celular:** barra de navegação inferior ao alcance do polegar e modal bottom-sheet.
  - **Tablet (retrato e paisagem):** barra lateral esquerda fixa (Navigation Rail), grade de 4 a 6 colunas (até 20+ torres visíveis de uma vez), painel lateral direito (Drawer) ao editar torre e visão dividida em 2 colunas no Catálogo e Controle.
- **Caixinha de Ferramentas CNC:** 39 ferramentas pré-cadastradas (fresas, brocas, machos, faceadores, alargadores, mandriladores, apalpador, etc.) + cadastro ilimitado de ferramentas próprias.
- **Troca entre Torres (Swap) e Desfazer:** troca ferramentas entre duas torres mantendo os corretores `H/D` fixos na torre física.
- **Backup Portátil em 1 Clique (.json):** exporte e importe toda a configuração entre PC, celular e tablet sem depender de nuvem.

---

## Como Instalar no Celular ou Tablet (Gratuito via GitHub Pages)
1. Suba esta pasta `doosan-app/` para um repositório público no **GitHub**.
2. No GitHub, vá em **Settings → Pages → Source** e escolha **GitHub Actions**.
3. O workflow automático [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml) gera e publica o link HTTPS diretamente a partir deste código aberto (com log público comprovando que o app publicado é idêntico ao código auditado).
4. Abra o link no navegador do **Celular ou Tablet**:
   - **Android / Tablet Android (Chrome):** toque em **Instalar** no topo (ou `⋮` → *Instalar aplicativo*).
   - **iPhone / iPad (Safari):** toque em **Instalar** no topo (ou *Compartilhar → Adicionar à Tela de Início*).

> Precisa de um arquivo **`.apk` instalável offline** para tablets Android da empresa? Veja a seção específica em **[SEGURANCA_E_AUDITORIA.md](./SEGURANCA_E_AUDITORIA.md)**.

---

## Rodar Localmente para Auditoria / Desenvolvimento
```bash
npm install
npm run dev      # Inicia servidor local com acesso via Wi-Fi (--host 0.0.0.0)
npm run build    # Gera arquivos estáticos puros em dist/
```

Licença: **[MIT](./LICENSE)**
