# Deck Test (`com.matheus.decktest.ulanziPlugin`)

Proof-of-concept Ulanzi Studio plugin (Protocol **V3.1.0**, target **Ulanzi Deck D200**).

## Features
- Displays **DECK TEST** with `196x196` PNG icons.
- Detects `keydown` (switches to state `1` / `Pressed`) and `keyup` (returns to state `0` / `Idle`).
- Logs test messages to console and `logMessage`.
- Handles clean initialization and shutdown (`SIGINT`, `SIGTERM`, WebSocket `close`).

## Install & Test in Ulanzi Studio
1. Install dependencies inside the plugin directory:
   ```bash
   npm install --omit=dev
   ```
2. Copy or link `plugins/com.matheus.decktest.ulanziPlugin` into Ulanzi Studio's plugins directory and restart Ulanzi Studio (`3.3.0+`).
3. Switch to **D200**, search for **Deck Test**, and drag **DECK TEST** onto a key.
4. Press and release the physical key on the D200 to verify state toggling and logs.
