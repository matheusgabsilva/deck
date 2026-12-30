/**
 * com.matheus.decktest.ulanziPlugin — Main Service (Node.js / Protocol V3.1.0)
 *
 * Minimal proof-of-concept targeting Ulanzi Deck D200:
 * - Connects to Ulanzi Studio via official common-node UlanziApi wrapper.
 * - Tracks action instances by context (uuid___key___actionid).
 * - Displays "DECK TEST" and switches between Idle (0) and Pressed (1) on keydown/keyup.
 * - Logs test events to console and Ulanzi Studio logMessage.
 * - Handles graceful shutdown on SIGINT / SIGTERM / WebSocket close.
 */

import UlanziApi from '../libs/ulanzi-api/index.js';

const PLUGIN_UUID = 'com.matheus.ulanzistudio.decktest';
const BUTTON_LABEL = 'DECK TEST';

const ud = new UlanziApi();
const actionInstances = new Map();
let isShuttingDown = false;

function logInfo(message) {
  console.log(`[DeckTest] ${message}`);
}

function logError(message, error) {
  console.error(`[DeckTest] ${message}`, error || '');
}

function ensureInstance(event) {
  const context = event?.context || ud.encodeContext(event || {});
  if (!actionInstances.has(context)) {
    actionInstances.set(context, {
      context,
      active: true,
      state: 0,
    });
  }
  return actionInstances.get(context);
}

function syncVisualState(instance) {
  if (!instance || !instance.active) return;
  ud.setState(instance.context, instance.state);
  ud.setTitle(instance.context, BUTTON_LABEL);
}

function shutdown(signal) {
  if (isShuttingDown) return;
  isShuttingDown = true;
  logInfo(`Shutting down (${signal})... Clearing ${actionInstances.size} instance(s).`);
  actionInstances.clear();
  try {
    if (ud.socket && typeof ud.socket.close === 'function') {
      ud.socket.close();
    }
  } catch (err) {
    logError('Error closing WebSocket during shutdown:', err);
  }
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

ud.onConnected(() => {
  logInfo(`Connected to Ulanzi Studio (${PLUGIN_UUID}).`);
  ud.logMessage('[DeckTest] Plugin initialized and connected.', 'info');
});

ud.onClose(() => {
  logInfo('WebSocket connection closed.');
});

ud.onError((err) => {
  logError('WebSocket error:', err);
});

ud.onAdd((event) => {
  const instance = ensureInstance(event);
  instance.state = 0;
  logInfo(`Action added: ${instance.context}`);
  syncVisualState(instance);
});

ud.onSetActive((event) => {
  const instance = ensureInstance(event);
  instance.active = Boolean(event?.active);
  logInfo(`Action active=${instance.active}: ${instance.context}`);
  if (instance.active) {
    syncVisualState(instance);
  }
});

ud.onKeyDown((event) => {
  const instance = ensureInstance(event);
  instance.state = 1;
  logInfo(`DECK TEST keydown detected on ${instance.context}`);
  ud.logMessage(`[DeckTest] keydown on ${instance.context}`, 'info');
  syncVisualState(instance);
});

ud.onKeyUp((event) => {
  const instance = ensureInstance(event);
  instance.state = 0;
  logInfo(`DECK TEST keyup detected on ${instance.context}`);
  ud.logMessage(`[DeckTest] keyup on ${instance.context}`, 'info');
  syncVisualState(instance);
});

ud.onClear((event) => {
  const items = Array.isArray(event?.param) ? event.param : [];
  for (const item of items) {
    const context = item?.context || ud.encodeContext(item || {});
    if (actionInstances.delete(context)) {
      logInfo(`Action cleared: ${context}`);
    }
  }
});

logInfo(`Starting main service for ${PLUGIN_UUID}...`);
ud.connect(PLUGIN_UUID);
