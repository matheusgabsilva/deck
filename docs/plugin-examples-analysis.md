# Análise dos Exemplos Oficiais de Plugins

Este documento analisa os dois plugins de demonstração incluídos no `UlanziDeckPlugin-SDK` e os exemplos oficiais do repositório `ulanzi-plugin-skill` (inspecionados via `fetch_example.py` em diretório temporário isolado, sem modificação dos originais).

---

## 1. Demos Locais do `UlanziDeckPlugin-SDK`

### 1.1. `com.ulanzi.analogclock.ulanziPlugin` (HTML / WebView)

- **Localização:** `vendor/UlanziDeckPlugin-SDK/demo/com.ulanzi.analogclock.ulanziPlugin/`
- **Arquitetura e Entrada:** `CodePath: "plugin/app.html"` (carregado em `QWebEngineView` pelo Studio). Carrega `libs/js/ulanziApi.js` (common-html) e `plugin/app.js`.
- **Manifesto:** `UUID: "com.ulanzi.ulanzistudio.analogclock"`, 1 ação (`clock`), `Software.MinVersion: "2.1.4"`, `States` com 1 entrada (`Name: "Clock"`).
- **Dependências:** zero dependências npm externas; usa apenas bibliotecas client-side em `libs/`.
- **Comunicação e Ciclo de Vida:**
  - Conecta via `$UD.connect('com.ulanzi.ulanzistudio.analogclock')`.
  - Mantém `ACTION_CACHES` indexado por `context` (`uuid___key___actionid`).
  - `onAdd` instancia `AnalogClock`; `onSetActive` pausa/retoma desenho conforme `jsn.active`; `onRun` alterna modo do relógio; `onClear` chama `destroyClock()` e limpa o cache.
  - Configurações ainda usam o padrão legado `onParamFromApp` / `onParamFromPlugin`.
- **Recursos Gráficos e Atualização Dinâmica:**
  - Desenha o relógio em `<canvas>` HTML5 em runtime e envia o Base64 para a tecla (padrão ideal para mostradores dinâmicos em HTML sem Node.js).
  - *Observação de validação:* `validate_plugin.py` passa com `0` erros e `3` warnings (ícones legados `144x144` e `40x40` em vez de `196x196`).

### 1.2. `com.ulanzi.APIRequest.ulanziPlugin` (Node.js + Webpack)

- **Localização:** `vendor/UlanziDeckPlugin-SDK/demo/com.ulanzi.APIRequest.ulanziPlugin/`
- **Arquitetura e Entrada:** `CodePath: "dist/app.js"` (bundle gerado por `webpack.config.js` a partir de `plugin/app.js` + `plugin/actions/APIRequest.js`).
- **Manifesto:** `UUID: "com.ulanzi.ulanzistudio.APIRequest"`, 2 ações (`matchResult`, `getResult`), `Inspect: "--inspect=127.0.0.1:9201"`, `Software.MinVersion: "2.1.4"`.
- **Dependências:** `ws`, `axios` / HTTP client e renderização SVG-para-PNG/texto empacotados em `dist/app.js` com fonte `dist/fonts/OpenSans-Regular.ttf`.
- **Comunicação e Ciclo de Vida:**
  - Usa `UlanziApi` de `plugin-common-node`.
  - `ACTION_CACHES` por `context`; `onAdd`, `onSetActive`, `onRun` (executa `instance.sendRequest()`), `onClear` (`instance.destroy()`).
  - Possui Property Inspectors separados por ação (`property-inspector/matchResult/`, `property-inspector/getResult/`).
- **Recursos Gráficos:**
  - Ícones de ação em SVG (`match.svg`, `text.svg`) e PNGs de resultado (`success.png`, `fail.png`).
  - *Observação de validação:* `validate_plugin.py` reporta `2` erros porque `States[0]` não declara `"Name"` (exigido na V3.1.0), além de `6` warnings de dimensões/formato de ícones legados.

---

## 2. Exemplos Oficiais do Catálogo `ulanzi-plugin`

Catálogo listado via `python3 .agents/skills/ulanzi-plugin/scripts/fetch_example.py --list`:

| ID | Pasta Oficial | Runtime / Padrão | Observações Principais |
| --- | --- | --- | --- |
| `photoshop` | `com.ulanzi.photoshop.ulanziPlugin` | Node bundle (`main.js`) + extensão UXP (`uxp-plugin/`) | Controle de camadas, ferramentas e ajustes via comunicação com extensão UXP; usa `States[].Name` em várias ações, mas mantém `Software.MinimumVersion` legado |
| `lightroom` | `com.ulanzi.AdobeLightroomClassic.ulanziPlugin` | Node + plugin Lua (`.lrplugin`) | Ajuste de parâmetros básicos, curvas e sliders com suporte a Keypad e Encoder |
| `aftereffects` | `com.ulanzi.aftereffects.ulanziPlugin` | Node + CEP/ExtendScript | Camadas de referência, âncoras em grade, expressões e marcadores |
| `premiere` | `com.ulanzi.premierepro.ulanziPlugin` | Node (`plugin/app.js`) + CEP + `node_modules` | Controle de timeline (`Keypad` + `Encoder`), Lumetri e exportação rápida; inclui traduções em 8 idiomas (`en.json`, `pt_PT.json`, `zh_CN.json`, etc.) e `THIRD_PARTY_NOTICES.md` |
| `davinci` | `com.ulanzi.davinciResolve.ulanziPlugin` | Python *(fora do escopo do protocolo JS)* | Rodas de cor, timeline e overlay; requer runtime Python próprio |
| `jianying` | `com.ulanzi.jianying.ulanziPlugin` | Python *(fora do escopo do protocolo JS)* | Atalhos, timeline e sliders nativos via Python |

### Padrões Aproveitados para Nossos Plugins D200

1. **Separação Serviço Principal vs. Property Inspector:** o serviço Node (`plugin/app.js` ou `dist/app.js`) mantém conexão WebSocket permanente, clientes HTTP/WebSocket externos e cache de instâncias por `actionid`/`context`; o Property Inspector apenas exibe/salva configurações (`setSettings`/`getSettings`).
2. **Atualização dinâmica eficiente:** emitir `setImage` / `setTitle` / `setState` apenas quando `active === true` e quando o estado realmente mudar (evitando redraws desnecessários em polling).
3. **Empacotamento limpo:** ícones `196x196` PNG, `States[].Name` sempre preenchido, `Devices: ["D200", "D200H", "D200X"]` e `Controllers: ["Keypad"]`.
