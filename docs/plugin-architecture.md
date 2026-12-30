# Arquitetura de Referência para Plugins Ulanzi D200

Esta arquitetura define o padrão reutilizável para os plugins deste repositório, visando compatibilidade com o **Ulanzi Deck D200** (runtime embarcado **Node.js 20.12.2**, Protocolo **V3.1.0** no Ulanzi Studio 3.3.0+) e preparação estrutural para futuras integrações (Windows, VPS/SSH, Docker, n8n, Hermes, Zabbix, Grafana e ferramentas audiovisuais).

---

## 1. Princípios Arquiteturais

1. **Separação estrita entre Serviço Principal e Property Inspector:**
   - **Serviço Principal (`plugin/app.js` / `dist/app.js`):** processo Node.js persistente que mantém o WebSocket com o Ulanzi Studio, gerencia instâncias de ações (`actionid`/`context`), clientes externos, timers/polling e atualizações visuais.
   - **Property Inspector (`property-inspector/*/inspector.html`):** interface leve carregada sob demanda (fundo transparente), responsável apenas por ler/salvar configurações (`getSettings` / `setSettings`) e enviar comandos transitórios (`sendToPlugin`). Não deve manter estado durável ou clientes de rede próprios.
2. **Modularidade por Camadas:**
   ```text
   com.matheus.<plugin>.ulanziPlugin/
   ├── manifest.json
   ├── assets/icons/              # Ícones PNG 196x196
   ├── libs/ulanzi-api/           # Wrapper WebSocket oficial (common-node)
   ├── plugin/
   │   ├── app.js                 # Bootstrap, ciclo de vida e roteamento de eventos
   │   ├── core/
   │   │   ├── logger.js          # Logging estruturado e seguro
   │   │   ├── actionRegistry.js  # Cache e isolamento por actionid/context
   │   │   └── poller.js          # Scheduler compartilhado com diff de estado
   │   ├── actions/               # Uma classe/módulo por Action UUID
   │   └── providers/             # Clientes externos desacoplados (HTTP/WS/OS)
   └── property-inspector/        # UIs de configuração por ação
   ```
3. **Instâncias Isoladas e Clientes Compartilhados:**
   - Cada botão configurado no D200 gera uma instância isolada no `actionRegistry` indexada por `actionid` (ou `context` quando exigido pelo helper).
   - Múltiplos botões que consultam o mesmo serviço (ex.: 4 botões de containers Docker ou 3 métricas do Zabbix) compartilham **um único cliente/provider** e **um único loop de polling** para reduzir consumo de CPU, memória e conexões.

---

## 2. Ciclo de Vida e Controle de Recursos

| Evento do Studio | Responsabilidade no Serviço Principal |
| --- | --- |
| `connected` | Registrar serviço principal; inicializar providers sob demanda; assinar configurações globais se necessário |
| `add` | Criar/recuperar instância no `actionRegistry`, aplicar `param`, respeitar `isInMultiAction`/`multiActionState` |
| `setactive` | Atualizar flag `active` da instância; **suprimir envio de imagens/títulos** enquanto `active === false` e pausar polling quando nenhuma instância do provider estiver ativa |
| `keydown` / `keyup` / `run` | Executar ação com debounce/proteção contra duplo disparo; usar `keydown`/`keyup` para feedback imediato ou detecção de hold |
| `didReceiveSettings` / `paramfromapp` | Atualizar configuração da instância e revalidar estado/display |
| `clear` | Destruir timers/listeners da instância e remover do `actionRegistry`; encerrar provider se contagem de consumidores chegar a zero |
| `SIGINT` / `SIGTERM` / `close` | Encerramento limpo de sockets, timers e processos filhos |

---

## 3. Comunicação com APIs Externas

Para futuras integrações (**Docker**, **n8n**, **Hermes**, **Zabbix**, **Grafana**, **VPS**, **Windows**):

- **Abstração via Providers (`plugin/providers/`):** cada integração implementa uma interface simples (`healthCheck()`, `fetchState()`, `execute(command, params)`, `dispose()`).
- **HTTP nativo do Node 20 (`fetch`) + `AbortController`:** evita dependências pesadas (`axios`, etc.) no runtime embarcado 20.12.2, garantindo timeouts explícitos (ex.: `3000–5000ms`).
- **Polling com Diffing:** o `poller` só dispara `setTitle` / `setImage` / `setState` quando o valor normalizado muda, evitando saturação do WebSocket do Ulanzi Studio.
- **Degradação Graciosa:** em caso de falha de rede, timeout ou autenticação expirada (`401`/`403`), exibir estado visual claro de indisponibilidade (`showAlert` ou ícone/título de erro) e aplicar backoff exponencial no polling.

---

## 4. Segurança e Configurações

- **Persistência:** usar `setSettings` / `getSettings` para configurações por tecla e `setGlobalSettings` / `getGlobalSettings` para credenciais/endpoints compartilhados entre ações do mesmo plugin.
- **Proteção de Segredos:** nunca registrar tokens, senhas ou chaves de API em `console.log`, `logMessage`, `manifest.json` ou arquivos de tradução. Mascarar cabeçalhos `Authorization` nos logs.
- **Execução Local (Windows / VPS):** validar parâmetros vindos do Property Inspector antes de invocar processos (`execFile`/`spawn` com lista de argumentos em vez de concatenação de shell sempre que possível).

---

## 5. Logging e Observabilidade

- Padronizar prefixo por componente: `[PluginName][Action|Provider] Mensagem`.
- Usar `console.log` / `console.error` para diagnóstico local e `logMessage` (quando conectado ao Studio) apenas para eventos relevantes de ciclo de vida e falhas acionáveis.
- Nunca silenciar exceções em callbacks assíncronos; capturar erros por instância para que uma tecla com erro não derrube o processo Node do plugin inteiro.
