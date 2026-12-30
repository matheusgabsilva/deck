# Instalação Local de Plugins no Ulanzi Studio (Windows / D200)

Este documento descreve o mecanismo oficial de instalação local de plugins no **Ulanzi Studio** (sem publicação no Marketplace UGC), diretórios, formato de pacote, atualização, remoção, logs e diagnóstico.

---

## 1. Como funciona a instalação de plugins no Ulanzi Studio

- O botão **"Carregar trabalho"** (*Upload Works*) do Ulanzi Studio abre `https://ugc.ulanzistudio.com/my?upload=1`, que é o **portal de publicação pública no Marketplace UGC** (exige login, capa, banners 3:2 e aprovação/moderação). **Ele não é um instalador local de desenvolvimento.**
- Para **desenvolvimento e instalação local (sideloading)**, o Ulanzi Studio escaneia diretamente o diretório de plugins no sistema de arquivos a cada inicialização, lê `manifest.json` dentro de cada pasta `*.ulanziPlugin`, exibe as ações na lista lateral e inicia o processo definido em `CodePath` (`node.exe` embarcado v20.12.2 para `.js` ou `QWebEngineView` para `.html`).

---

## 2. Mecanismo descoberto

1. **Cópia de pasta descompactada (usuário final / pacote `dist/`):** extrair a pasta `com.<publisher>.<plugin>.ulanziPlugin/` (com `node_modules/` já incluído) para o diretório de plugins do Studio.
2. **Junction de diretório (desenvolvimento iterativo no Windows):** criar um link NTFS *Junction* (`New-Item -ItemType Junction` no PowerShell ou `mklink /J`) apontando o diretório de plugins do Studio para a pasta do projeto no repositório. Não exige privilégios de administrador no Windows (diferente de symlinks).

---

## 3. Diretórios utilizados

| Sistema | Diretório de Plugins |
| --- | --- |
| **Windows** | `%APPDATA%\Ulanzi\UlanziDeck\Plugins\` (`C:\Users\<usuario>\AppData\Roaming\Ulanzi\UlanziDeck\Plugins\`) |
| **macOS** | `~/Library/Application Support/Ulanzi/UlanziDeck/Plugins/` |

Outros diretórios relevantes no Windows:
- Dados do usuário e ícones: `%APPDATA%\Ulanzi\UlanziDeck\`
- Logs de serviço de plugin: `%APPDATA%\Ulanzi\UlanziStudio\logs\{mainServiceUUID}.log`

---

## 4. Formato correto dos pacotes

- **Instalação local (pasta):** diretório chamado exatamente `com.matheus.decktest.ulanziPlugin/` contendo `manifest.json` diretamente na raiz, ícones `196x196` PNG, código (`plugin/app.js`), `libs/` e `node_modules/` (dependência `ws`).
- **Distribuição / UGC (`.zip`):** arquivo `com.matheus.decktest.ulanziPlugin.zip` (≤ 50 MB) onde a **raiz do ZIP é a própria pasta `com.matheus.decktest.ulanziPlugin/`** (e não os arquivos soltos).
  - Artefatos gerados em `dist/`:
    - `dist/com.matheus.decktest.ulanziPlugin/` (pasta pronta para cópia/link)
    - `dist/com.matheus.decktest.ulanziPlugin.zip` (91.412 bytes)
    - `dist/com.matheus.decktest.ulanziPlugin.zip.sha256` (`9db3c818ce17621e4ed0d0fdf4299b9b3c947a9fbb63b552204f818f1c925dbe`)
- *Nota sobre versionamento UGC:* o portal UGC exige `Version` no formato estrito `x.y.z` (3 segmentos) no `manifest.json`.

---

## 5. Procedimento de instalação (Windows)

### Opção A — Usando o pacote pronto (`dist/com.matheus.decktest.ulanziPlugin.zip`)
1. Feche completamente o **Ulanzi Studio** (ícone da bandeja do sistema → **Quit / Sair**).
2. Extraia `dist\com.matheus.decktest.ulanziPlugin.zip` para `%APPDATA%\Ulanzi\UlanziDeck\Plugins\`, garantindo que o resultado seja:
   `%APPDATA%\Ulanzi\UlanziDeck\Plugins\com.matheus.decktest.ulanziPlugin\manifest.json`
3. Abra o **Ulanzi Studio**, selecione o dispositivo **D200**, limpe a busca na lista de ações, procure por **Deck Test** e arraste **DECK TEST** para uma tecla livre (ou em um perfil de teste separado para não alterar o perfil `Executar`).

### Opção B — Junction de desenvolvimento (PowerShell)
```powershell
$dst = "$env:APPDATA\Ulanzi\UlanziDeck\Plugins\com.matheus.decktest.ulanziPlugin"
$src = "<CAMINHO_DO_REPO>\dist\com.matheus.decktest.ulanziPlugin"
New-Item -ItemType Junction -Path $dst -Target $src
```
Em seguida, reinicie completamente o Ulanzi Studio.

---

## 6. Procedimento de atualização

1. Feche o Ulanzi Studio completamente (para encerrar o processo Node.js em memória).
2. Se instalado por **cópia**, substitua a pasta em `%APPDATA%\Ulanzi\UlanziDeck\Plugins\com.matheus.decktest.ulanziPlugin\` pelo novo pacote `dist/` (as configurações salvas pelo Studio via `setSettings` permanecem preservadas pelo Studio).
3. Se instalado por **Junction**, atualize/reconstrua `dist/com.matheus.decktest.ulanziPlugin/` e apenas reinicie o Studio.

---

## 7. Procedimento de remoção

1. Remova a ação **DECK TEST** das teclas onde estiver configurada no Studio.
2. Feche completamente o Ulanzi Studio.
3. Remova a pasta ou Junction `%APPDATA%\Ulanzi\UlanziDeck\Plugins\com.matheus.decktest.ulanziPlugin`:
   - *Atenção:* se for um **Junction**, use `Remove-Item $dst` ou `rmdir` no Windows (nunca apague recursivamente de dentro do link para não apagar os arquivos do repositório).

---

## 8. Procedimento de diagnóstico

1. **Ação não aparece na lista:** verifique o dispositivo selecionado (**D200**), limpe o campo de busca, verifique `Devices` (`["D200","D200H","D200X"]`) e `Controllers` (`["Keypad"]`).
2. **Falha silenciosa ao carregar:** confirme que `manifest.json` está diretamente dentro de `com.matheus.decktest.ulanziPlugin\`, que `UUID` principal tem exatamente 4 segmentos e que `node_modules\ws` existe na pasta instalada.
3. **Executar com flags de debug no Windows:**
   ```bat
   "C:\...\Ulanzi Studio.exe" --log --logLevel=debug --webRemoteDebug --nodeRemoteDebug
   ```
   - Node.js inspector: abrir `chrome://inspect` no Chrome (quando `"Inspect"` estiver configurado no `manifest.json`).
   - HTML inspector: abrir `http://localhost:9292`.

---

## 9. Logs e localização

- **Logs do Studio / Plugin:** `%APPDATA%\Ulanzi\UlanziStudio\logs\{mainServiceUUID}.log` (e saída capturada quando iniciado com `--log --logLevel=debug`).
- **Eventos de log do plugin:** enviados via `ud.logMessage(...)` e `console.log('[DeckTest] ...')`.

---

## 10. Compatibilidade de versões

- `com.matheus.decktest.ulanziPlugin` declara `Software.MinVersion: "3.3.0"` por utilizar `setState`, `setTitle` e `States[].Name` do **Protocolo V3.1.0**.
- Runtime Node.js embarcado documentado: `20.12.2`.

---

## 11. Evidências e fontes oficiais

- Documentação oficial da Skill: `.agents/skills/ulanzi-plugin/references/plugin-workflow.md` (§ *Local installation and host acceptance*, *Platform-specific development deployment*, *Publishing To UGC*, *Debugging Flags*).
- SDK oficial: `vendor/UlanziDeckPlugin-SDK/README.md` (§ *Debug in Desktop App*).
- Fórum oficial Ulanzi Studio: `https://bbs.ulanzistudio.com/thread-64-1-1.html` (instalação local em `AppData\Roaming\Ulanzi\UlanziDeck\Plugins`) e `https://bbs.ulanzistudio.com/forum.php?mod=viewthread&tid=464` (publicação UGC).

---

## 12. Problemas encontrados e soluções

| Problema encontrado | Solução aplicada |
| --- | --- |
| Botão "Carregar trabalho" do Studio abre o portal público UGC (`ugc.ulanzistudio.com/my?upload=1`), não um instalador local | Documentada a separação entre publicação UGC (`.zip`) e instalação local direta em `%APPDATA%\Ulanzi\UlanziDeck\Plugins\` |
| Ambiente remoto atual é Linux sem acesso ao computador Windows nem ao D200 físico | Pacote completo `dist/com.matheus.decktest.ulanziPlugin.zip` (com `node_modules/ws` e checksum SHA-256) preparado e validado via WebSocket; instalação final e teste físico claramente marcados para execução no Windows local |
