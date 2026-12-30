# Relatório da Fase 02.1 — Investigação, Instalação Local e Validação

## 1. Resumo Executivo

Foi investigado e documentado o mecanismo oficial de instalação local de plugins no **Ulanzi Studio** (diferenciando-o do portal público UGC), preparado o artefato distribuível `dist/com.matheus.decktest.ulanziPlugin.zip` com checksum SHA-256 e executadas todas as validações possíveis no ambiente remoto Linux.

---

## 2. Descobertas Principais

- **Portal UGC (`https://ugc.ulanzistudio.com/my?upload=1`):** portal público de publicação no Marketplace (aceita `.zip` ≤ 50 MB com a pasta `*.ulanziPlugin/` na raiz e exige versão `x.y.z`, capa e banners). Não serve para sideloading local de desenvolvimento.
- **Instalação Local no Windows:** o Ulanzi Studio carrega pastas descompactadas `*.ulanziPlugin/` diretamente de `%APPDATA%\Ulanzi\UlanziDeck\Plugins\` (ou via NTFS *Junction* durante o desenvolvimento) e exige reinício completo do Studio pela bandeja do sistema.

---

## 3. Artefatos Preparados em `dist/`

- `dist/com.matheus.decktest.ulanziPlugin/` — pacote completo descompactado (inclui `node_modules/ws`).
- `dist/com.matheus.decktest.ulanziPlugin.zip` — arquivo ZIP pronto para extração no Windows ou upload futuro (91.412 bytes).
- `dist/com.matheus.decktest.ulanziPlugin.zip.sha256` — `9db3c818ce17621e4ed0d0fdf4299b9b3c947a9fbb63b552204f818f1c925dbe`.

---

## 4. Tabela de Testes Finais

| Teste | Resultado | Evidência |
| --- | --- | --- |
| Validação estrita do manifesto (`--strict-icons`) | **APROVADO** | `validate_plugin.py dist/com.matheus.decktest.ulanziPlugin --strict-icons` → `OK: 0 errors, 0 warning(s)` |
| Validação dos ícones | **APROVADO** | 5 arquivos PNG `(196, 196) RGBA` em `assets/icons/` |
| Verificação de dependências | **APROVADO** | `npm --prefix dist/com.matheus.decktest.ulanziPlugin ls --omit=dev` → `ws@8.23.4` |
| Verificação de sintaxe Node.js | **APROVADO** | `node --check dist/com.matheus.decktest.ulanziPlugin/plugin/app.js` → exit code `0` |
| Teste de inicialização e encerramento | **APROVADO** | Processo Node iniciado com `127.0.0.1 39069 pt_PT` e encerrado via `SIGTERM` com `code: 0` |
| Teste de comunicação WebSocket | **APROVADO** | Ciclo completo validado: `connected` → `logMessage` → `add` (`setState: 0`, `setTitle: "DECK TEST"`) → `keydown` (`setState: 1`, `logMessage`) → `keyup` (`setState: 0`, `logMessage`) → `clear` |
| Integridade do pacote ZIP e SHA-256 | **APROVADO** | `sha256sum -c com.matheus.decktest.ulanziPlugin.zip.sha256` → `OK` |
| Integridade do perfil original `Executar` | **APROVADO** | `sha256sum profiles/Executar.ulanziDeckProfile` → `bec2cd423a82aa9fabf87c8c0e0e40f3f199069073146c89c6113423717cf860` |
| Carregamento pelo Ulanzi Studio (Windows) | **NÃO DISPONÍVEL NO AMBIENTE** | VM remota Ubuntu 24.04 sem acesso ao computador Windows do usuário |
| Teste físico no Ulanzi Deck D200 | **NÃO DISPONÍVEL NO AMBIENTE** | Hardware D200 físico não conectado ao ambiente remoto |

---

## 5. Única Etapa Pendente no Computador Local (Windows)

Para concluir a validação em hardware real:
1. Baixar/atualizar o repositório no Windows e extrair `dist/com.matheus.decktest.ulanziPlugin.zip` para `%APPDATA%\Ulanzi\UlanziDeck\Plugins\`.
2. Reiniciar o Ulanzi Studio (Sair pela bandeja → abrir novamente).
3. Em um perfil de teste separado (sem alterar o perfil `Executar`), arrastar **DECK TEST** para uma tecla no **D200**, pressionar/soltar fisicamente e confirmar a troca visual entre `Idle` e `Pressed`.
