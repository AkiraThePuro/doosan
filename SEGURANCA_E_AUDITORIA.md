# Relatório de Segurança e Guia de Auditoria (Superiores & TI)

Este documento foi elaborado para que **gestores, supervisores e a equipe de TI** possam auditar o aplicativo **Doosan T1–T50** em menos de 5 minutos e comprovar que **não existe vírus, malware, coleta de dados ou código oculto**.

---

## 1. Garantias Técnicas Verificáveis

| Critério de Segurança | Situação do Aplicativo | Como Verificar no Código |
| :--- | :--- | :--- |
| **Código-Fonte Aberto** | 100% aberto sob Licença MIT | Toda a lógica está em texto legível na pasta `src/` e `public/` |
| **Pacotes de Terceiros no App** | **ZERO (`dependencies: {}`)** | Abrir `package.json` — apenas `vite` é usado para empacotar em desenvolvimento |
| **Envio de Dados / Internet** | **ZERO requisições externas** | Sem `XMLHttpRequest`, sem `WebSocket`, sem APIs externas; o único `fetch` está em `public/sw.js` restrito à própria origem do app (`self.registration.scope`) |
| **Fontes / CDNs / Rastreadores** | **ZERO** | Usa fontes nativas do sistema e ícones SVG embutidos em `src/components/icons.js` |
| **Acesso ao Dispositivo** | **Isolado em Sandbox** | Roda como PWA dentro da sandbox do navegador (não acessa arquivos privados, câmera, microfone, SMS, GPS ou rede interna) |
| **Armazenamento de Dados** | **100% Local (IndexedDB)** | Os nomes das ferramentas ficam apenas no próprio aparelho; exportação `.json` só ocorre quando o operador clica manualmente |
| **Proteção contra XSS / Injeção** | **Ativa** | `escapeHtml()` em textos, `sanitizeCssColor()` em cores, validação estrita + limite de 2 MB na importação JSON (`src/services/backupValidator.js`) |

---

## 2. Roteiro de Auditoria Rápida para TI (5 Minutos)

1. **Inspecione `package.json`:** confirme que `"dependencies": {}` está vazio e que não há scripts suspeitos (`preinstall`/`postinstall`).
2. **Inspecione `index.html`:** confirme que não carrega nenhum `<script>` ou `<link>` de domínio externo.
3. **Verifique chamadas de rede na pasta `src/`:** rode no terminal:
   ```powershell
   Select-String -Path "src\**\*" -Pattern "fetch|http://|https://|eval\(|Function\(|WebSocket"
   ```
   *(Você verá apenas referências documentais/validação de link HTTPS — zero envio de dados).*
4. **Build Reprodutível no GitHub Actions:** o arquivo `.github/workflows/deploy.yml` constrói a pasta `dist/` diretamente nos servidores públicos do GitHub a partir do código-fonte aberto, permitindo comprovar que o aplicativo instalado no celular/tablet corresponde exatamente ao código revisado.

---

## 3. Como Distribuir em Celulares e Tablets da Empresa

### Opção 1 — Instalação Direta via PWA (Recomendado para Android, iPhone e iPad)
- Sem passar por lojas de terceiros e sem instalar executáveis no sistema operacional.
- Basta publicar o repositório no **GitHub Pages** (gratuito, HTTPS automático) e abrir o link no Chrome (Android/Tablet) ou Safari (iPhone/iPad) → **Instalar aplicativo / Adicionar à Tela de Início**.
- O app aparece com ícone próprio, abre em tela cheia (com layout dedicado para Tablet) e funciona **100% sem internet** no chão de fábrica.

### Opção 2 — Arquivo `.apk` Nativo para Google Drive (Celular e Tablet Android)
O projeto já inclui o wrapper open source **Capacitor Android** em `android/` (com zero permissões perigosas em `AndroidManifest.xml` — sem câmera, GPS, contatos, microfone ou leitura de arquivos privados) e a ponte transparente de exportação de backup em `MainActivity.java` (~45 linhas).
1. Suba o repositório aberto no GitHub (`main`).
2. O workflow [`.github/workflows/build-apk.yml`](./.github/workflows/build-apk.yml) compila automaticamente o **`Doosan-T1-T50.apk`** + **`Doosan-T1-T50.apk.sha256`** nos servidores públicos do GitHub.
3. Baixe o artefato `Doosan-T1-T50-APK` e disponibilize o `.apk` no **Google Drive** (ou MDM da empresa). Qualquer auditor de TI pode comparar o hash `SHA-256` do arquivo no Drive com o log público do GitHub Actions para confirmar 100% de integridade!
