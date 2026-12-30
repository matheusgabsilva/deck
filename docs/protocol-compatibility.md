# Compatibilidade de Protocolos — SDK V2.1.2 vs. Protocolo V3.1.0 (Alvo: Ulanzi D200)

Este documento consolida a comparação técnica entre a base documentada no **UlanziDeckPlugin-SDK (V2.1.2)** e a especificação **JavaScript Plugin Development Protocol V3.1.0** (Skill `ulanzi-plugin`), definindo o que é comprovadamente utilizável no **Ulanzi Deck D200**.

---

## 1. Visão Geral das Versões

| Componente | Versão de Protocolo | Host Mínimo Documentado | Observação |
| --- | --- | --- | --- |
| `UlanziDeckPlugin-SDK` (README / `manifest.md` / `UlanziDeckSimulator`) | **V2.1.2** | Ulanzi Studio `3.0.11` (3.0.5 para `setGlobalSettings` por UUID) | O simulador implementa apenas eventos até V2.1.2 |
| `common-node` (`ulanzideck-api`) e `common-html` | **V3.1.0** *(parcial)* | Studio `3.3.0` para `setState`/`setImage`/`setTitle` | `constants.js` e `ulanziApi.js` já exportam `setState`, `setImage`, `setTitle`, `setFeedbackLayout`, `setFeedback` |
| Skill `ulanzi-plugin` (`js-plugin-protocol-V3.1.0.md`) | **V3.1.0** | Ulanzi Studio `3.3.0` (baseline JS/Node: `3.0.0`) | Referência atual de manifesto, validação (`validate_plugin.py`) e ciclo de vida |

---

## 2. Diferenças Entre V2.1.2 e V3.1.0

### Métodos e Comandos Adicionados (após V2.1.2 → V3.0.0 / V3.1.0)
- **Atualização de display de tecla (V3.1.0, Studio `3.3.0+`):**
  - `setState`: seleciona índice `0` ou `1` declarado em `States[]`.
  - `setImage`: atualiza imagem padrão em runtime (`isDefault: true`) ou temporária (`isDefault: false`, objeto único em `icons`).
  - `setTitle`: atualiza o texto exibido na tecla (`text`).
- **Assinatura de AI Agent (V3.0.0, Studio `3.2.0+`):**
  - `subscribeAiAgentState`, `unsubscribeAiAgentState`, `getAiAgentProjects`, `getAiAgentSessions` e eventos `didReceiveAiAgentState`, `didReceiveAiAgentProjects`, `didReceiveAiAgentSessions`.
  - *Restrição documentada:* habilitado apenas quando um dispositivo `AU05` está online (não aplicável ao D200).

### Métodos Legados / Depreciados (Substituídos)
- `state` (legado V1.x/V2.x para alterar estado/ícone de tecla): mantido apenas para retrocompatibilidade com hosts `< 3.3.0` e com o `UlanziDeckSimulator`. Em Studio `3.3.0+`, usar `setState` / `setImage` / `setTitle`.
- `paramfromplugin`: não deve ser usado para sincronização de configurações em novos plugins; usar `setSettings` / `getSettings` / `didReceiveSettings` (persistência) e `sendToPlugin` / `sendToPropertyInspector` (mensagens transitórias).
- `openview`: marcado como não recomendado desde V1.2.1; preferir `openurl` quando necessário.
- `Software.MinimumVersion`: depreciado em favor de `Software.MinVersion`.

### Alterações em Eventos e Payloads
- **Startup:** V3.1.0 adiciona o parâmetro `softwareVersion` na inicialização para permitir feature-gating por versão do host.
- **Execução em Multi-Action (V3.1.0):** `add`, `run`, `keydown`, `keyup` e startup do Property Inspector passam a incluir `isInMultiAction` e `multiActionState` (chegam como string em query params HTML; requerem parse booleano explícito).
- **Teclas (V2.0.0+):** `keydown` e `keyup` substituem eventos antigos de long-press (`long-press-start`/`long-press-end` removidos); `run` permanece como atalho simples equivalente ao disparo de tecla.

### Mudanças no `manifest.json`
- `States[].Name`: **obrigatório** e não vazio na V3.1.0 (o validador `validate_plugin.py` rejeita manifestos sem `Name` nos estados).
- `States[]`: estritamente **1 ou 2 entradas** (índices `0` e `1`). Variações dinâmicas devem usar `setImage` (`isDefault: false`) e `setTitle`.
- `States[].MultiActionImage`: imagem opcional para exibição em ações múltiplas.
- `SupportedInKeyLogicActions`: controla visibilidade em gatilhos de ação (padrão `true`).
- Metadados UGC adicionados na V3.1.0: `Detail`, `Banner` (array de caminhos relativos) e `URL`.

---

## 3. Matriz de Compatibilidade para o Ulanzi Deck D200

| Recurso / API | Protocolo | Suporte no D200 | Status de Verificação |
| --- | --- | --- | --- |
| `Controllers: ["Keypad"]` | V1.3+ / V3.1 | **Sim** (14 teclas programáveis `196x196`) | Documentado e validado no perfil real `Executar.ulanziDeckProfile` |
| `Controllers: ["Encoder"]` / `dialdown` / `dialup` / `dialrotate` | V1.3+ / V3.1 | **Não** (D200 não possui dials físicos) | Documentado (`AGENTS.md` e `protocol-v3.1-notes.md`) |
| `Devices: ["D200", "D200H", "D200X"]` | V2.0.3+ / V3.1 | **Sim** (filtro padrão recomendado para família D200) | Documentado na Skill |
| Conexão WebSocket (`connected`, `add`, `setactive`, `clear`) | V1.1+ / V3.1 | **Sim** | Testável no `UlanziDeckSimulator` e Studio |
| Eventos de tecla (`keydown`, `keyup`, `run`) | V2.0+ / V3.1 | **Sim** | Testável no `UlanziDeckSimulator`; comportamento físico requer D200 real |
| Configurações (`setSettings`, `getSettings`, `didReceiveSettings`, Global Settings) | V2.0+ / V2.1.2 | **Sim** | Testável no `UlanziDeckSimulator` e Studio |
| Mensagens PI ↔ Serviço (`sendToPlugin`, `sendToPropertyInspector`) | V2.0+ / V3.1 | **Sim** | Testável no `UlanziDeckSimulator` e Studio |
| Utilitários de host (`logMessage`, `toast`, `showAlert`, `openurl`) | V1.2+ / V2.0+ | **Sim** | Depende do Ulanzi Studio desktop |
| Comandos V3.1 (`setState`, `setImage`, `setTitle`) | V3.1.0 (Studio `3.3.0+`) | **Sim (via Studio 3.3.0+)** | **Requer validação no Studio 3.3.0+ e D200 físico** (não simulado pelo `UlanziDeckSimulator`) |
| Comando legado `state` | V1.x / V2.x | **Sim (Studio < 3.3.0 e Simulador)** | Suportado no `UlanziDeckSimulator`; usar como fallback quando `Software.MinVersion < 3.3.0` |
| `setFeedbackLayout` / `setFeedback` | V2.1.0 | **Não** (exclusivo de barra de dials do `D200X`) | Documentado na Skill |
| AI Agent Protocol (`subscribeAiAgentState`, etc.) | V3.0.0 | **Não** (restrito a `AU05`) | Documentado na Skill |

---

## 4. Diretriz Adotada no Projeto

1. **Novos plugins V3.1.0 para D200:** definir `Software.MinVersion: "3.3.0"` quando utilizarem `setState`, `setImage` e `setTitle`, declarando `States[].Name` obrigatório e `Devices: ["D200", "D200H", "D200X"]` com `Controllers: ["Keypad"]`.
2. **Retrocompatibilidade ou uso com `UlanziDeckSimulator`:** quando o plugin precisar rodar no simulador V2.1.2 ou em Studio `3.0.x`, usar `state` legado (ou detectar `softwareVersion` na inicialização para escolher entre `setState`/`setTitle`/`setImage` e `state`).
3. **Nunca afirmar validação em hardware** com base apenas em `validate_plugin.py` ou `UlanziDeckSimulator`.
