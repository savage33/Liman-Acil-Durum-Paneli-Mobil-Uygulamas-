
import { EmergencySignal } from '../types';

const CHANNEL_NAME = 'PORT_EMERGENCY_SIGNALS';
const EVENT_NAME = 'PORT_SIGNAL_UPDATE';
const channel = new BroadcastChannel(CHANNEL_NAME);

const notifyUpdate = () => {
  try {
    channel.postMessage({ type: 'SIGNAL_UPDATED' });
  } catch (e) {}
  window.dispatchEvent(new CustomEvent(EVENT_NAME));
};

export const signalService = {
  sendSignal: async (signal: EmergencySignal): Promise<void> => {
    try {
      const existing: EmergencySignal[] = JSON.parse(localStorage.getItem('signals') || '[]');
      const updated = [signal, ...existing.filter(s => s.id !== signal.id)];
      localStorage.setItem('signals', JSON.stringify(updated));
      notifyUpdate();
      return Promise.resolve();
    } catch (e) {
      return Promise.reject(e);
    }
  },

  respondToSignal: async (signalId: string, responderName: string): Promise<void> => {
    try {
      const existing: EmergencySignal[] = JSON.parse(localStorage.getItem('signals') || '[]');
      const updated = existing.map(s => {
        if (s.id === signalId) {
          return {
            ...s,
            status: 'RESPONDED' as const,
            responderName,
            respondedAt: Date.now()
          };
        }
        return s;
      });
      localStorage.setItem('signals', JSON.stringify(updated));
      notifyUpdate();
      return Promise.resolve();
    } catch (e) {
      return Promise.reject(e);
    }
  },

  getSignals: (includeArchived: boolean = true): EmergencySignal[] => {
    try {
      const data = localStorage.getItem('signals');
      const signals: EmergencySignal[] = data ? JSON.parse(data) : [];
      return includeArchived ? signals : signals.filter(s => !s.isArchived);
    } catch (e) {
      return [];
    }
  },

  onSignalReceived: (callback: () => void) => {
    const handleEvent = () => callback();
    window.addEventListener(EVENT_NAME, handleEvent);
    const listener = (event: MessageEvent) => {
      if (event.data?.type === 'SIGNAL_UPDATED') callback();
    };
    channel.addEventListener('message', listener);
    return () => {
      window.removeEventListener(EVENT_NAME, handleEvent);
      channel.removeEventListener('message', listener);
    };
  },

  archiveAll: () => {
    try {
      const existing: EmergencySignal[] = JSON.parse(localStorage.getItem('signals') || '[]');
      const updated = existing.map(s => ({ ...s, isArchived: true }));
      localStorage.setItem('signals', JSON.stringify(updated));
      notifyUpdate();
    } catch (e) {}
  }
};
