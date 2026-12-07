import mqtt, { MqttClient } from 'mqtt';
import type { SyncPayload } from '@dataxscape/shared';
import { COUNTDOWN_BROKERS, MQTT_SYNC_TOPIC } from '../constants';

type SyncListener = (payload: SyncPayload) => void;
type StatusListener = (connected: boolean) => void;

class CountdownSyncService {
  private client: MqttClient | null = null;
  private listeners: Set<SyncListener> = new Set();
  private statusListeners: Set<StatusListener> = new Set();
  private isConnecting = false;
  private currentBrokerIdx = 0;
  private lastHandledActionId = '';
  private pendingPublish: SyncPayload | null = null;
  public isConnected = false;
  private clientId =
    'dataxscape_' +
    (typeof window !== 'undefined' ? window.location.hash.replace('#', '') || 'stage' : 'node') +
    '_' +
    Math.random().toString(16).substring(2, 8);

  constructor() {
    if (typeof window !== 'undefined') {
      this.connect();
    }
  }

  public getStatus(): boolean {
    return Boolean(this.client?.connected);
  }

  public onStatusChange(listener: StatusListener): () => void {
    this.statusListeners.add(listener);
    listener(this.getStatus());
    return () => {
      this.statusListeners.delete(listener);
    };
  }

  private notifyStatus(connected: boolean) {
    this.isConnected = connected;
    this.statusListeners.forEach((l) => {
      try {
        l(connected);
      } catch (e) {
        console.warn('Status listener error:', e);
      }
    });
  }

  public connect() {
    if (this.client?.connected || this.isConnecting) return;
    this.isConnecting = true;

    const brokerUrl = COUNTDOWN_BROKERS[this.currentBrokerIdx % COUNTDOWN_BROKERS.length];

    try {
      this.client = mqtt.connect(brokerUrl, {
        clientId: this.clientId,
        clean: true,
        connectTimeout: 8000,
        reconnectPeriod: 3000,
      });

      this.client.on('connect', () => {
        this.isConnecting = false;
        this.notifyStatus(true);
        this.client?.subscribe(MQTT_SYNC_TOPIC, { qos: 1 }, (err) => {
          if (err) console.warn('[CountdownSync] Subscribe error:', err);
        });
        if (this.pendingPublish) {
          const queued = this.pendingPublish;
          this.pendingPublish = null;
          this.client?.publish(MQTT_SYNC_TOPIC, JSON.stringify(queued), { qos: 1, retain: true });
        }
      });

      this.client.on('message', (_topic, message) => {
        try {
          const payload = JSON.parse(message.toString()) as SyncPayload;
          if (payload.id && payload.id === this.lastHandledActionId) return;
          this.listeners.forEach((listener) => {
            try {
              listener(payload);
            } catch (err) {
              console.error('[CountdownSync] Listener error:', err);
            }
          });
        } catch (err) {
          console.warn('[CountdownSync] Message parse note:', err);
        }
      });

      this.client.on('error', () => {
        this.isConnecting = false;
        this.notifyStatus(false);
      });

      this.client.on('close', () => {
        this.isConnecting = false;
        this.notifyStatus(false);
      });

      this.client.on('offline', () => {
        this.isConnecting = false;
        this.notifyStatus(false);
        this.currentBrokerIdx++;
      });
    } catch {
      this.isConnecting = false;
      this.notifyStatus(false);
    }
  }

  public subscribe(listener: SyncListener): () => void {
    this.listeners.add(listener);
    if (!this.client?.connected) {
      this.connect();
    }
    return () => {
      this.listeners.delete(listener);
    };
  }

  public publish(payload: SyncPayload) {
    const actionId =
      payload.id || `${payload.type}_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    payload.id = actionId;
    payload.sentAt = payload.sentAt || Date.now();
    this.lastHandledActionId = actionId;

    const json = JSON.stringify(payload);
    if (this.client?.connected) {
      this.pendingPublish = null;
      this.client.publish(MQTT_SYNC_TOPIC, json, { qos: 1, retain: true });
    } else {
      // Queue latest payload so it reliably publishes even if MQTT connect takes >1s
      this.pendingPublish = { ...payload };
      this.connect();
    }
  }
}

export const countdownSync = new CountdownSyncService();
