# Manual do Proprietário — Doosan T1–T50 (`GUIA_DE_CONTROLE.md`)

Bem-vindo ao manual de controle total do seu aplicativo **Doosan T1–T50**.
Ele foi construído para rodar **100% offline**, sem mensalidades, sem servidor pago e com todos os controles fáceis de achar e editar.

---

## 1. Mapa do Código (Onde clicar para editar cada coisa)

Use a busca do editor por **`[EDITE AQUI]`** para encontrar instantaneamente todos os pontos personalizáveis!

| O que você quer alterar | Arquivo exato |
| :--- | :--- |
| **Cores, fontes, bordas e Tema Escuro/Claro** | `src/config/theme.css` |
| **Textos, nome "Doosan", rótulos, abas e nº de torres** | `src/config/content.js` |
| **Ligar/desligar funções (Histórico, Swap, Status, Logs)** | `src/config/features.js` |
| **Lista padrão de ferramentas CNC da caixinha** | `src/config/defaultTools.js` |
| **Ícones do app na tela inicial do celular** | `public/icons/` (`icon-192.png`, `icon-512.png`, `icon-maskable-*.png`, `icon.svg`) |
| **Nome curto / cores do ícone instalado (PWA)** | `public/manifest.json` |
| **Banco de dados local (e ponto único para nuvem futura)** | `src/services/storageService.js` |
| **Tela das 50 Torres (T1 a T50)** | `src/components/turretGrid.js` |
| **Caixinha de seleção de ferramentas + Troca (Swap)** | `src/components/turretModal.js` |
| **Tela do Catálogo (cadastrar novas ferramentas)** | `src/components/catalogView.js` |
| **Painel de Controle do Dono** | `src/components/ownerPanel.js` |
| **Licença Open Source e Auditoria para TI/Superiores** | `LICENSE`, `README.md`, `SEGURANCA_E_AUDITORIA.md` |
| **Publicação automática Open Source no GitHub Pages** | `.github/workflows/deploy.yml` |
| **Compilação automática do `.apk` Android no GitHub** | `.github/workflows/build-apk.yml` |
| **Projeto nativo Android (ícones, splash e ponte de backup)** | `android/` e `capacitor.config.json` |

> **Dica (Link Open Source no App):** Depois de subir o projeto no GitHub, cole o link do repositório no campo `openSource.repoUrl` dentro de `src/config/content.js`. Um botão **"Ver Código-Fonte Público"** aparece automaticamente na aba **Controle** para os seus superiores auditarem o código direto do celular ou tablet!
>
> **Port para Tablet:** Em tablets Android e iPads (`>= 768px`), o app muda automaticamente para uma **barra lateral fixa**, exibe **4 a 6 torres por linha**, abre o seletor como **painel lateral direito (Drawer)** e organiza o Catálogo e o Controle em **2 colunas**.

> **Dica:** Pelo próprio celular, abra a aba **Controle** na barra inferior para mudar cores, alternar claro/escuro, ligar/desligar funções, ver logs e fazer **Backup em 1 clique (.json)** sem tocar em código!

---

## 2. Como Rodar no PC e Testar no Celular via Wi-Fi

> **Nota para Windows PowerShell:** Se `npm` der aviso de política de scripts, use `npm.cmd` (como abaixo) ou libere uma única vez com `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.

1. Abra o terminal na pasta `doosan-app`:
   ```powershell
   cd "c:\Users\Luan Brasil\Downloads\Site\doosan-app"
   ```
2. Inicie o servidor local liberado para a rede Wi-Fi:
   ```powershell
   npm.cmd run dev
   ```
3. O terminal vai mostrar dois endereços parecidos com:
   - **No PC:** `http://localhost:5173/`
   - **No Celular (mesmo Wi-Fi):** `http://192.168.X.X:5173/` *(use o endereço `Network` que aparecer no terminal, ou rode `ipconfig` para ver seu Endereço IPv4)*.
4. Digite o endereço `http://192.168.X.X:5173/` no navegador do celular (Chrome no Android ou Safari no iPhone) e pronto!

> **Para testar o modo PWA / Offline real localmente:**
> ```powershell
> npm.cmd run build
> npm.cmd run preview
> ```
> *(O Service Worker offline é ativado automaticamente no build de produção).*

---

## 3. Como Colocar no Ar de Graça e Instalar no Celular

O comando `npm.cmd run build` gera a pasta **`dist/`** com arquivos estáticos puros. Ela roda de graça por anos em qualquer serviço abaixo:

### Opção A — Cloudflare Pages (mais rápido, sem precisar de Git)
1. Rode `npm.cmd run build` dentro de `doosan-app/`.
2. Acesse [pages.cloudflare.com](https://pages.cloudflare.com) e crie uma conta gratuita.
3. Clique em **Workers & Pages → Create → Pages → Direct Upload**.
4. Arraste a pasta **`doosan-app/dist`** e clique em **Deploy**.
5. Você recebe um link `https://seu-app.pages.dev` permanente e com HTTPS (necessário para instalar o PWA no celular).

### Opção B — GitHub Pages Open Source Automático (Recomendado para Superiores / TI)
1. Crie um repositório **Público** no GitHub (ex.: `doosan-t50`) e envie os arquivos da pasta `doosan-app/` para a branch `main`.
2. No GitHub, abra **Settings → Pages → Source** e selecione **GitHub Actions**.
3. O workflow já incluso (`.github/workflows/deploy.yml`) compila e publica o link HTTPS automaticamente — comprovando para seus superiores que o app no ar veio 100% do código aberto auditável!
4. *(Opcional)* Se quiser também gerar um arquivo **`.apk`** para tablets Android sem loja, siga a seção 3 do arquivo `SEGURANCA_E_AUDITORIA.md`.

### Opção C — Gerar o `Doosan-T1-T50.apk` para Baixar pelo Google Drive (Celular e Tablet Android)
1. Suba a pasta `doosan-app/` para um repositório **Público** no GitHub (branch `main`).
2. No GitHub, abra a aba **Actions** → clique em **Gerar APK Android (Doosan T1-T50)** *(ele já roda automaticamente ao subir o código, ou clique em **Run workflow**)*.
3. Ao terminar (~2 minutos), role até **Artifacts** e baixe **`Doosan-T1-T50-APK`** (vem com `Doosan-T1-T50.apk` + hash `SHA-256` para auditoria de TI).
4. Extraia o arquivo **`Doosan-T1-T50.apk`** e suba no seu **Google Drive**!
5. Qualquer pessoa em celular ou tablet Android baixa pelo link do Google Drive, toca no `.apk`, libera *"Instalar apps desconhecidos"* uma vez e o **Doosan T1–T50** fica instalado como aplicativo nativo 100% offline.

### Como Instalar na Tela Inicial do Celular ou Tablet (Ícone de App Nativo)
- **Android / Tablet Android (Chrome):** Abra o link HTTPS do app e toque no botão **Instalar** no topo direito (ou menu `⋮` → *Instalar aplicativo*).
- **iPhone / iPad (Safari):** Abra o link HTTPS no Safari, toque em **Instalar** no topo para ver o passo a passo (ou toque no botão **Compartilhar** → **Adicionar à Tela de Início**).

---

## 4. Backup e Transferência Entre PC e Celular (1 Clique)

Todos os dados das 50 torres ficam salvos localmente no dispositivo (IndexedDB). Para nunca perder nada ou copiar a configuração das torres de um celular para outro:
1. Vá na aba **Controle** → toque em **Exportar Backup (.json)**.
2. Envie esse arquivo `.json` para o outro aparelho (WhatsApp, Drive, cabo, etc.).
3. No outro aparelho, abra a aba **Controle** → **Importar Backup (.json)**, confira o resumo na tela e confirme!

---

## 5. Como Fazer Updates do App (v1.1, v1.2, v1.3...)

Sempre que você (ou eu) alterar cores, ferramentas, telas ou recursos no projeto:

1. **Aumente o número da versão** em `android/app/build.gradle`:
   - `versionCode` sempre sobe +1 (ex.: `2` → `3` → `4`).
   - `versionName` muda para o nome legível (ex.: `"1.1"` → `"1.2"`).
2. **Envie para o GitHub** rodando no PowerShell dentro de `doosan-app`:
   ```powershell
   git add -A; git commit -m "Atualizacao v1.2"; git push
   ```
3. **Baixe o novo `.apk`** na aba **Actions → Gerar APK Android → Artifacts (`Doosan-T1-T50-APK`)** (~2 minutos) e substitua o arquivo no **Google Drive**.
4. **Instale por cima no celular/tablet:** graças à assinatura fixa configurada em `android/app/doosan-debug.keystore`, a partir da **v1.1** todos os próximos updates instalam **por cima do app antigo mantendo todas as suas torres T1–T50 salvas!** *(Por boa prática, sempre faça um Backup `.json` em 1 clique antes de atualizar).*

---

## 6. Como Pedir Alterações Futuras Mantendo Tudo Organizado

Sempre que quiser evoluir o app, peça citando o arquivo ou a aba desejada. Exemplos:
- *"Adicione 10 ferramentas novas de torno/fresa no `src/config/defaultTools.js`."*
- *"Quero um botão de exportar a tabela T1–T50 em PDF/impressão para colar na máquina Doosan."*
- *"Quero adicionar o campo 'Vida útil em peças' nas torres, com chave liga/desliga no `src/config/features.js`."*
- *"Quero conectar o `src/services/storageService.js` ao Supabase para sincronizar entre vários operadores da oficina."*
