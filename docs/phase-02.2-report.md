# Relatório da Fase 02.2 — Diagnóstico e Correção do Plugin `com.matheus.decktest.ulanziPlugin`

## 1. Diagnóstico e Causa Raiz

Na auditoria do plugin `plugins/com.matheus.decktest.ulanziPlugin/` contra o wrapper oficial (`libs/ulanzi-api/libs/ulanziApi.js`), a especificação **V3.1.0** (`js-plugin-protocol-V3.1.0.md`) e o **SDK V2.1.2**, foram identificadas as seguintes causas para a ausência de resposta visual ao pressionar/soltar a tecla no D200:

1. **Comandos V3.1 exclusivos sem fallback legado (`setState`/`setTitle` vs. `state`):**
   - A versão inicial enviava exclusivamente `setState` e `setTitle` (introduzidos no **Ulanzi Studio 3.3.0**). Em instalações do Ulanzi Studio `< 3.3.0` (como `3.0.x–3.2.x`), ou quando `softwareVersion` não é passado no `process.argv`, esses comandos são ignorados pelo host, enquanto o comando legado `state` (`setStateIcon`) funciona em todas as versões (`3.0.x` até `3.3.0+`).
   - Além disso, `manifest.json` declarava `Software.MinVersion: "3.3.0"` sem necessidade, podendo bloquear ou gerar incompatibilidade em hosts `3.0.x–3.2.x`.
2. **Ausência de handler para o evento `run`:**
   - A implementação anterior tratava apenas `keydown` e `keyup`, sem registrar `ud.onRun`. Caso o host ou configuração dispare `run`, nenhum feedback ocorria.
3. **Ausência de reconexão automática WebSocket:**
   - `UlanziApi` (`common-node`) não possui reconexão automática quando a conexão inicial falha (`ECONNREFUSED`) ou é encerrada (`close`/`error`).
4. **Bug no encerramento e falta de log local observável:**
   - `shutdown()` referenciava `ud.socket` (inexistente) em vez de `ud.websocket`.
   - `console.log` em processos Node em background não fica visível sem `--log`, dificultando confirmar se o processo iniciou e recebeu eventos no Windows.

---

## 2. Correções Implementadas

- **`plugins/com.matheus.decktest.ulanziPlugin/manifest.json`:**
  - `Software.MinVersion` ajustado para `"3.0.0"` (baseline compatível com feature-gating).
- **`plugins/com.matheus.decktest.ulanziPlugin/plugin/app.js`:**
  - Captura de `process.argv.slice(2)` (`address`, `port`, `language`, `softwareVersion`) **antes** de `ud.connect()` (que executa `process.argv.splice(2)`).
  - Feature-gating automático por versão do host: usa `setState` + `setTitle` em Studio `>= 3.3.0` e fallback `setStateIcon` (`cmd: "state"`) em Studio `< 3.3.0` ou quando `softwareVersion` não é informado.
  - Suporte completo a `keydown`, `keyup` e `run` (com pulso visual de `200ms` em `run` caso não haja `keydown` ativo).
  - Reconexão automática WebSocket com backoff exponencial (`1s` até `10s`) em `close`/`error`.
  - Encerramento limpo corrigido (`ud.websocket.close()` + limpeza de timers).
  - Log local em `<pluginRoot>/decktest.log` + `console.log` + `ud.logMessage`.

---

## 3. Testes Executados

| Teste | Resultado | Evidência |
| --- | --- | --- |
| `validate_plugin.py dist/com.matheus.decktest.ulanziPlugin --strict-icons` | **APROVADO** | `OK: 0 errors, 0 warning(s)` |
| `node --check plugins/com.matheus.decktest.ulanziPlugin/plugin/app.js` | **APROVADO** | Exit code `0` |
| `npm --prefix plugins/com.matheus.decktest.ulanziPlugin ls --omit=dev` | **APROVADO** | `ws@8.23.4` |
| Ciclo WebSocket V3.1.0 (`Studio 3.4.4`) | **APROVADO** | `connected` → `add` (`setState 0`, `setTitle`) → `keydown` (`setState 1`) → `keyup` (`setState 0`) → `clear` → `SIGTERM` (`exit=0`) |
| Ciclo WebSocket Legado (`Studio 3.0.11`) + `run` + Reconexão | **APROVADO** | `connected` (conn 1) → `add` (`state 0`) → `run` (`state 1` → `state 0`) → `close` → reconexão automática (`conn 2`) → `SIGTERM` (`exit=0`) |
| Integridade ZIP e SHA-256 (`dist/`) | **APROVADO** | `53f732dc3221fdbc7c3c05944d7e415fcce0f0f4605f549328053ad8289a42ea` (`OK`) |
| Integridade de `profiles/Executar.ulanziDeckProfile` | **APROVADO** | `bec2cd423a82aa9fabf87c8c0e0e40f3f199069073146c89c6113423717cf860` |
| Teste físico no D200 (Windows) | **NÃO DISPONÍVEL NO AMBIENTE** | VM remota Linux sem acesso ao Windows/D200 físico |

---

## 4. Comandos PowerShell para Diagnóstico no Windows

Execute no PowerShell do Windows caso queira inspecionar processos e logs locais após atualizar o plugin:

```powershell
# 1. Verificar processo Node.js do plugin em execução
Get-CimInstance Win32_Process -Filter "Name like '%node%'" | Select-Object ProcessId, CommandLine

# 2. Ler o log próprio gerado pelo plugin
Get-Content "$env:APPDATA\Ulanzi\UlanziDeck\Plugins\com.matheus.decktest.ulanziPlugin\decktest.log" -Tail 50

# 3. Listar e ler logs do Ulanzi Studio
Get-ChildItem "$env:APPDATA\Ulanzi\UlanziStudio\logs" -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending | Select-Object -First 10
Get-Content "$env:APPDATA\Ulanzi\UlanziStudio\logs\com.matheus.ulanzistudio.decktest.log" -Tail 50 -ErrorAction SilentlyContinue
```
