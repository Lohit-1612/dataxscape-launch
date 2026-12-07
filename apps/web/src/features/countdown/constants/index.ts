export { MQTT_SYNC_TOPIC, BROADCAST_CHANNEL_NAME, DEFAULT_TARGET_DATE } from '@dataxscape/shared';

export const COUNTDOWN_BROKERS = [
  'wss://broker.emqx.io:8084/mqtt',
  'wss://broker.hivemq.com:8884/mqtt',
] as const;
