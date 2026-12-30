/**
 * com.matheus.decktest.ulanziPlugin — Main Service (Node.js)
 *
 * Proof-of-concept targeting Ulanzi Deck D200:
 * - Captures startup arguments (address, port, language, softwareVersion) before SDK mutates argv.
 * - Connects to Ulanzi Studio via official common-node UlanziApi wrapper with auto-reconnect.
 * - Tracks action instances by context (uuid___key___actionid).
 * - Handles keydown, keyup, and run events cleanly.
 * - Feature-gates V3.1 display commands (setState/setTitle on Studio >= 3.3.0) with legacy
 *   state fallback (setStateIcon) for Studio 3.0.x–3.2.x or when softwareVersion is omitted.
 * - Writes diagnostic logs to console, Ulanzi Studio logMessage, and <pluginRoot>/decktest.log.
 * - Handles graceful shutdown on SIGINT / SIGTERM.
 */

import fs from 'fs';
import path from 'path';
import UlanziApi, { Utils } from '../libs/ulanzi-api/index.js';

const PLUGIN_UUID = 'com.matheus.ulanzistudio.decktest';
const BUTTON_LABEL = 'DECK TEST';

// Capture argv before UlanziApi.connect() calls process.argv.splice(2)
const startupArgs = process.argv.slice(2);
const [startupAddress, startupPort, startupLanguage, startupSoftwareVersion] = startupArgs;

const pluginRoot = Utils.getPluginPath();
const logFilePath = path.join(pluginRoot, 'decktest.log');

const ud = new UlanziApi();
const actionInstances = new Map();
let isShuttingDown = false;
let reconnectTimer = null;
let reconnectAttempt = 0;

function writeLog(level, message) {
  const line = `${new Date().toISOString()} [${level.toUpperCase()}] [DeckTest] ${message}`;
  if (level === 'error') {
    console.error(line);
  } else {
    console.log(line);
  }
  try {
    fs.appendFileSync(logFilePath, `${line}\n`, 'utf8');
  } catch {
    // Ignore file write errors if plugin directory is read-only
  }
}

function isHostV33OrNewer(versionStr) {
  if (!versionStr || typeof versionStr !== 'string') return false;
  const parts = versionStr.trim().split('.').map((n) => Number.parseInt(n, 10));
  if (parts.length < 2 || Number.isNaN(parts[0]) || Number.isNaN(parts[1])) return false;
  if (parts[0] > 3) return true;
  if (parts[0] < 3) return false;
  return parts[1] >= 3;
}

const useV31Display = isHostV33OrNewer(startupSoftwareVersion);

function ensureInstance(event) {
  const context = event?.context || ud.encodeContext(event || {});
  if (!actionInstances.has(context)) {
    actionInstances.set(context, {
      context,
      active: true,
      state: 0,
      pressedByKeyDown: false,
      runPulseTimer: null,
    });
  }
  return actionInstances.get(context);
}

function syncVisualState(instance) {
  if (!instance || !instance.active) return;
  if (useV31Display) {
    ud.setState(instance.context, instance.state);
    ud.setTitle(instance.context, BUTTON_LABEL);
  } else {
    ud.setStateIcon(instance.context, instance.state, BUTTON_LABEL);
  }
}

function clearInstanceTimers(instance) {
  if (instance?.runPulseTimer) {
    clearTimeout(instance.runPulseTimer);
    instance.runPulseTimer = null;
  }
}

function scheduleReconnect() {
  if (isShuttingDown || reconnectTimer) return;
  const delayMs = Math.min(1000 * (2 ** reconnectAttempt), 10000);
  reconnectAttempt += 1;
  writeLog('info', `Scheduling WebSocket reconnect in ${delayMs}ms (attempt ${reconnectAttempt})...`);
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    if (!isShuttingDown) {
      ud.connect(PLUGIN_UUID, startupPort || 3906, startupAddress || '127.0.0.1');
    }
  }, delayMs);
}

function shutdown(signal) {
  if (isShuttingDown) return;
  isShuttingDown = true;
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
  writeLog('info', `Shutting down (${signal})... Clearing ${actionInstances.size} instance(s).`);
  for (const instance of actionInstances.values()) {
    clearInstanceTimers(instance);
  }
  actionInstances.clear();
  try {
    if (ud.websocket && typeof ud.websocket.close === 'function') {
      ud.websocket.close();
    }
  } catch (err) {
    writeLog('error', `Error closing WebSocket during shutdown: ${err?.message || err}`);
  }
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('uncaughtException', (err) => {
  writeLog('error', `Uncaught exception: ${err?.stack || err}`);
});
process.on('unhandledRejection', (reason) => {
  writeLog('error', `Unhandled rejection: ${reason}`);
});

ud.onConnected(() => {
  reconnectAttempt = 0;
  writeLog(
    'info',
    `Connected to Ulanzi Studio (${PLUGIN_UUID}) | displayMode=${useV31Display ? 'V3.1(setState/setTitle)' : 'Legacy(state)'}`
  );
  ud.logMessage('[DeckTest] Plugin initialized and connected.', 'info');
});

ud.onClose(() => {
  writeLog('warn', 'WebSocket connection closed.');
  scheduleReconnect();
});

ud.onError((err) => {
  writeLog('error', `WebSocket error: ${err}`);
  scheduleReconnect();
});

ud.onAdd((event) => {
  const instance = ensureInstance(event);
  instance.state = 0;
  instance.pressedByKeyDown = false;
  clearInstanceTimers(instance);
  writeLog('info', `Action added: ${instance.context}`);
  syncVisualState(instance);
});

ud.onSetActive((event) => {
  const instance = ensureInstance(event);
  instance.active = Boolean(event?.active);
  writeLog('info', `Action active=${instance.active}: ${instance.context}`);
  if (instance.active) {
    syncVisualState(instance);
  }
});

ud.onKeyDown((event) => {
  const instance = ensureInstance(event);
  clearInstanceTimers(instance);
  instance.pressedByKeyDown = true;
  instance.state = 1;
  writeLog('info', `DECK TEST keydown detected on ${instance.context}`);
  ud.logMessage(`[DeckTest] keydown on ${instance.context}`, 'info');
  syncVisualState(instance);
});

ud.onKeyUp((event) => {
  const instance = ensureInstance(event);
  clearInstanceTimers(instance);
  instance.pressedByKeyDown = false;
  instance.state = 0;
  writeLog('info', `DECK TEST keyup detected on ${instance.context}`);
  ud.logMessage(`[DeckTest] keyup on ${instance.context}`, 'info');
  syncVisualState(instance);
});

ud.onRun((event) => {
  const instance = ensureInstance(event);
  writeLog('info', `DECK TEST run detected on ${instance.context} (pressedByKeyDown=${instance.pressedByKeyDown})`);
  ud.logMessage(`[DeckTest] run on ${instance.context}`, 'info');
  if (!instance.pressedByKeyDown) {
    clearInstanceTimers(instance);
    instance.state = 1;
    syncVisualState(instance);
    instance.runPulseTimer = setTimeout(() => {
      instance.runPulseTimer = null;
      if (!instance.pressedByKeyDown) {
        instance.state = 0;
        syncVisualState(instance);
      }
    }, 200);
  }
});

ud.onClear((event) => {
  const items = Array.isArray(event?.param) ? event.param : [];
  for (const item of items) {
    const context = item?.context || ud.encodeContext(item || {});
    const instance = actionInstances.get(context);
    if (instance) {
      clearInstanceTimers(instance);
      actionInstances.delete(context);
      writeLog('info', `Action cleared: ${context}`);
    }
  }
});

writeLog(
  'info',
  `Starting ${PLUGIN_UUID} | node=${process.version} | args=${JSON.stringify(startupArgs)} | root=${pluginRoot}`
);
ud.connect(PLUGIN_UUID, startupPort || 3906, startupAddress || '127.0.0.1');
