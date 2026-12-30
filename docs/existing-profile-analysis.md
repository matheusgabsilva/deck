# Análise do Perfil Existente — `Executar.ulanziDeckProfile`

Este documento registra a análise técnica integral do backup real [Executar.ulanziDeckProfile](../profiles/Executar.ulanziDeckProfile), preservado intacto em `profiles/Executar.ulanziDeckProfile` (`SHA-256: bec2cd423a82aa9fabf87c8c0e0e40f3f199069073146c89c6113423717cf860`).

> **Regra de preservação:** o arquivo original em `profiles/Executar.ulanziDeckProfile` nunca deve ser modificado diretamente. Toda inspeção foi feita em cópia de trabalho isolada.

---

## 1. Estrutura Interna do Arquivo

O arquivo `.ulanziDeckProfile` (158.508 bytes) é um pacote ZIP precedido por um cabeçalho binário de 12 bytes do Ulanzi Studio (`554c5a00...` / `ULZ...`).

Estrutura interna extraída:

```text
f428497b-68a4-438b-9ec6-28bb9c303f3e.ulanziProfile/
├── f77053bd-5f18-4632-ad84-b087101d9947.png   # Ícone do perfil (196x196 RGBA, 4.850 bytes)
├── manifest.json                               # Manifesto raiz do perfil
└── Profiles/
    ├── 631b7a67-b7d7-4f5a-8129-e5964ec45888/   # Página 1 (página inicial)
    │   ├── manifest.json
    │   ├── Files/                              # (vazio)
    │   └── Images/                             # 15 arquivos PNG
    └── 081a2268-23e2-4102-a87b-19faaa5353f2/   # Página 2
        ├── manifest.json
        ├── Files/
        │   └── gpedit.msc                      # 147.439 bytes (incorporado)
        └── Images/                             # 8 arquivos PNG
```

### Manifesto Raiz (`manifest.json`)

| Campo | Valor |
| --- | --- |
| `Name` | `Executar` |
| `Version` | `2.0` |
| `Device.Model` | `D200` |
| `Device.UUID` | `546cd95299863fea` |
| `Icon` | `f77053bd-5f18-4632-ad84-b087101d9947.png` |
| `Pages.Current` | `631b7a67-b7d7-4f5a-8129-e5964ec45888` |
| `Pages.Pages` | `["631b7a67-b7d7-4f5a-8129-e5964ec45888", "081a2268-23e2-4102-a87b-19faaa5353f2"]` |

---

## 2. Representação das Ações no Ulanzi Studio

Cada página declara dois controladores em `Controllers`:
- `Encoder`: presente no JSON, sem ações (o D200 não possui dials físicos).
- `Keypad`: grade `5 colunas × 3 linhas` (`0_0` até `4_2`, formato `coluna_linha`).

Tipos de ações nativas identificados no perfil:

1. **Comandos nativos do Windows (`com.ulanzi.ulanzideck.runCommandOnWin.*`):**
   - Plugin `Windows commands` (`UUID: com.ulanzi.ulanzideck.runCommandOnWin`, v`1.0.3`).
   - Exemplos: `.network`, `.controlPanel`.
2. **Ação Múltipla (`com.ulanzi.ulanzideck.multiactions.routine`):**
   - Encadeia sub-ações sequenciais dentro de `ActionParam.Actions`:
     - `com.ulanzi.ulanzideck.system.hotkey`: envia atalho `Win+R`.
     - `com.ulanzi.ulanzideck.multiactions.delay` *(opcional)*: pausa em milissegundos (`Value: 1000`).
     - `com.ulanzi.ulanzideck.system.text`: digita o comando (`TypingMode: 1`) e pressiona Enter (`Enter: true`).
3. **Navegação de Páginas e Perfis (`com.ulanzi.ulanzideck.page.*`):**
   - `page.next`: avança para a próxima página.
   - `page.prev`: retorna para a página anterior.
   - `page.switch`: alterna para outro perfil (`Profile` + `ProfileUUID`).
4. **Janela / Fundo (`com.ulanzi.ulanzideck.smallwindow.window`):**
   - Ocupa a posição `3_2` em ambas as páginas (`SmallViewMode: 2` na Página 1; `SmallViewMode: 1` na Página 2).

---

## 3. Páginas Existentes e Inventário de Botões

### Página 1 — `631b7a67-b7d7-4f5a-8129-e5964ec45888` (Página Inicial / `Current`)

Posições ocupadas: **12 de 15** (`0_2`, `4_2` livres).

| Posição | Rótulo (`Text`) | Tipo de Ação | O que executa | `ActionID` |
| --- | --- | --- | --- | --- |
| `0_0` | *(ícone Network)* | `runCommandOnWin.network` | Abre configurações de rede do Windows (nativo) | `99df3b56-6ec0-4098-ad12-6532a0a6fb73` |
| `0_1` | `G. DISP` | `multiactions.routine` | `Win+R` → `devmgmt.msc ` + Enter (Gerenciador de Dispositivos) | `937a51dd-ff93-4848-9eee-c4f659d47970` |
| `1_0` | *(ícone Control Panel)* | `runCommandOnWin.controlPanel` | Abre o Painel de Controle do Windows (nativo) | `d3262942-62ec-454d-876a-4a92df7b3725` |
| `1_1` | `CTRL Users` | `multiactions.routine` | `Win+R` → `control userpasswords2` + Enter (Contas de Usuário) | `94047132-78ab-4926-a9c5-bceb4f4c8f2a` |
| `1_2` | *(Next page)* | `page.next` | Avança para a Página 2 | `72d640e2-e9ba-42c9-ab8b-42e1796c01c9` |
| `2_0` | `MSTSC` | `multiactions.routine` | `Win+R` → Delay `1000ms` → `mstsc` + Enter (Área de Trabalho Remota) | `ab2537aa-02d3-4d40-827b-0bc9b407b574` |
| `2_1` | `Domínio` | `multiactions.routine` | `Win+R` → `sysdm.cpl` + Enter (Propriedades do Sistema / Domínio) | `112be2ee-cdec-4e67-aaf8-1fa4d67b78b9` |
| `2_2` | `HOME` | `page.switch` | Alterna para o perfil `Matheus` (`8a9a4b87-98b8-4a11-a19b-d30bbd54f47f`) | `86cc4a26-eeaf-4ba7-a326-4c3beff4dd54` |
| `3_0` | `MSINFO32` | `multiactions.routine` | `Win+R` → `msinfo32` + Enter (Informações do Sistema) | `4451d15a-4698-48ed-b616-735d50ff8310` |
| `3_1` | `Central de rede` | `multiactions.routine` | `Win+R` → `ncpa.cpl` + Enter (Conexões de Rede) | `e4b8d51c-a8d3-4926-bebb-87aa948da0c7` |
| `3_2` | *(Configurações de fundo)* | `smallwindow.window` | Controle nativo de mini janela (`SmallViewMode: 2`) | `548c5943-edf6-4cd6-b820-db85c307ccd7` |
| `4_0` | `IMPRESSORA` | `multiactions.routine` | `Win+R` → `control printers` + Enter (Dispositivos e Impressoras) | `4c1a11be-d97d-4cdc-9267-5485c0d42e45` |
| `4_1` | `Desinstalar` | `multiactions.routine` | `Win+R` → `appwiz.cpl` + Enter (Programas e Recursos) | `671dd8e5-2b82-4c2c-8c55-0c361a40fd15` |

### Página 2 — `081a2268-23e2-4102-a87b-19faaa5353f2` (Ferramentas de Domínio / GPO)

Posições ocupadas: **8 de 15** (`0_1`, `0_2`, `1_1`, `2_1`, `3_1`, `4_1`, `4_2` livres).

| Posição | Rótulo (`Text`) | Tipo de Ação | O que executa | `ActionID` |
| --- | --- | --- | --- | --- |
| `0_0` | `GPO` | `multiactions.routine` | `Win+R` → `gpmc.msc` + Enter (Gerenciamento de Política de Grupo) | `ea217ed8-5f8a-4380-accc-e081a4fea4f7` |
| `1_0` | `U. AD` | `multiactions.routine` | `Win+R` → `dsa.msc` + Enter (Usuários e Computadores do AD) | `6edbb870-8d70-4223-b6fd-ff5396dae45c` |
| `1_2` | *(Previous page)* | `page.prev` | Retorna para a Página 1 | `064822fb-7e09-4030-a218-2344806eb244` |
| `2_0` | `EDITOR GPO` | `multiactions.routine` | `Win+R` → `Files/gpedit.msc` + Enter (Editor de Política de Grupo Local) | `cb43e3bb-5658-46ba-af77-e218f2a2951e` |
| `2_2` | `HOME` | `page.switch` | Alterna para o perfil `Matheus` (`8a9a4b87-98b8-4a11-a19b-d30bbd54f47f`) | `7d0800c3-3dd4-4d43-a53b-aa4685b82d52` |
| `3_0` | `DOMÍNIO` | `multiactions.routine` | `Win+R` → `domain.msc` + Enter (Domínios e Relações de Confiança do AD) | `b16c4767-da29-4008-969f-c0313cab56d7` |
| `3_2` | *(Configurações de fundo)* | `smallwindow.window` | Controle nativo de mini janela (`SmallViewMode: 1`) | `9f97ad74-1c8f-4346-9475-2bf92bf4c71e` |
| `4_0` | `EDITOR GPO` | `multiactions.routine` | `Win+R` → `Files/gpedit.msc` + Enter *(duplicado de `2_0`)* | `49e9daf1-ae5d-4719-96b4-90c0eb0bd02c` |

---

## 4. Recursos e Imagens Incorporados

### Imagens

- **Ícone do Perfil:** `f77053bd-5f18-4632-ad84-b087101d9947.png` (`196x196` RGBA, 4.850 bytes).
- **Ícones padrão do Studio / ações nativas:**
  - `btn_hotkey.png` (`196x196` RGBA, 1.310 bytes)
  - `btn_text.png` (`196x196` RGBA, 1.162 bytes)
  - `btn_duration.png` (`196x196` RGBA, 1.984 bytes, Página 1)
  - `btn_nextPage.png` (`196x196` RGBA, 1.171 bytes, Página 1)
  - `btn_previousPage.png` (`196x196` RGBA, 1.164 bytes, Página 2)
  - `controlPanel.png` (`256x256` RGBA, 12.347 bytes, Página 1)
  - `network.png` (`256x256` RGBA, 90.228 bytes, Página 1)
- **Ícones personalizados do usuário (`Images/user_*.png`):**
  - Todos estão em `196x196` RGBA.
  - O ícone `user_ffba8dc8-4d14-4594-abbf-f2648aedf7e7.png` (2.748 bytes, `HOME`) é idêntico nas duas páginas.
  - Os demais fundos `user_*.png` (8 na Página 1 e 4 na Página 2, 1.027 bytes cada, `sha256:3327cb54b43e`) compartilham a mesma imagem base com rótulo renderizado via `ViewParam[0].Font` (`Source Han Sans SC`, tamanho `9`, cor branca `16777215`, alinhado em `bottom`).

### Arquivos Incorporados (`Files/`)

- **Página 2 (`081a2268-23e2-4102-a87b-19faaa5353f2/Files/gpedit.msc`):**
  - Arquivo MMC de 147.439 bytes (`sha256:04ba702fca9b`) incorporado ao perfil e referenciado como `"Files/gpedit.msc"` nos botões `2_0` e `4_0`.

---

## 5. Dependências Externas Identificadas

1. **Sistema Operacional Windows:** todos os atalhos e comandos (`*.msc`, `*.cpl`, `mstsc`, `msinfo32`, `control`) dependem do Windows.
2. **RSAT / Ferramentas de Active Directory:** `gpmc.msc`, `dsa.msc` e `domain.msc` (Página 2) exigem Remote Server Administration Tools instalados no Windows ou execução em controlador de domínio.
3. **Perfil externo `Matheus` (`8a9a4b87-98b8-4a11-a19b-d30bbd54f47f`):** referenciado pelos botões `2_2` (`HOME`) em ambas as páginas; não faz parte deste backup e precisa existir no Ulanzi Studio para que a troca de perfil funcione.
4. **Caminho `Files/gpedit.msc`:** os botões `2_0` e `4_0` da Página 2 dependem de o arquivo estar em `Files/gpedit.msc` (ou de o sistema possuir `gpedit.msc` caso sejam ajustados futuramente).
5. **Plugin nativo `com.ulanzi.ulanzideck.runCommandOnWin` (v1.0.3):** utilizado nos botões `0_0` e `1_0` da Página 1.

---

## 6. Possibilidades de Integração com Plugins Próprios

As ações nativas atuais (`Win+R`, troca de página, troca de perfil e `runCommandOnWin`) já cumprem bem o papel de atalhos simples e **não precisam ser reimplementadas como plugins**.

O desenvolvimento de plugins próprios para o D200 (em Node.js usando Protocolo V3.1.0) agrega valor nos pontos em que ações nativas possuem limitações:

1. **Execução direta sem depender de `Win+R` e foco de janela:**
   - Um plugin Node.js pode lançar ferramentas administrativas diretamente (`child_process.spawn`), eliminando a necessidade de `delay` (como os `1000ms` do botão `MSTSC`) e evitando falhas quando outra janela captura o foco durante a digitação.
2. **Feedback dinâmico na tela `196x196` do D200 (`setTitle`, `setImage`, `setState`):**
   - Exibir status em tempo real diretamente nos botões (ex.: IP ativo/conectividade na tecla de rede, status de serviço Windows/AD, ou contagem/confirmação de sessão RDP ativa).
3. **Ações parametrizáveis via Property Inspector:**
   - Por exemplo, um botão `MSTSC` configurável com host/usuário alvo ou múltiplos perfis de conexão sem precisar duplicar macros `Win+R`.
4. **Aproveitamento dos slots livres:**
   - A Página 1 possui 2 slots livres (`0_2`, `4_2`) e a Página 2 possui 7 slots livres (`0_1`, `0_2`, `1_1`, `2_1`, `3_1`, `4_1`, `4_2`), além da duplicata em `4_0`, permitindo adicionar novas ações de plugins próprios mantendo intactos os atalhos atuais.
