// Centralized helper for Flutter <-> JS communication
export const NativeBridge = {
  send: (action, payload = {}) => {
    if (window.AppChannel) {
      const message = JSON.stringify({ action, payload });
      window.AppChannel.postMessage(message);
      console.log(`[Bridge] Sent:`, action);
    } else {
      console.warn(`[Bridge Missing] Attempted to send:`, action, payload);
    }
  }
};
