// Tiny pub/sub event bus for decoupled component communication.
class EventBus {
  constructor() {
    this.map = new Map();
  }

  on(event, handler) {
    if (!this.map.has(event)) this.map.set(event, new Set());
    this.map.get(event).add(handler);
    return () => this.off(event, handler);
  }

  once(event, handler) {
    const off = this.on(event, (...args) => {
      off();
      handler(...args);
    });
    return off;
  }

  off(event, handler) {
    this.map.get(event)?.delete(handler);
  }

  emit(event, payload) {
    this.map.get(event)?.forEach((handler) => {
      try {
        handler(payload);
      } catch (err) {
        console.warn('Event handler error', event, err);
      }
    });
  }

  clear() {
    this.map.clear();
  }
}

export const bus = new EventBus();
