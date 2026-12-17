// Zynk Chat - Uygulama Adı ve Canlı Ses (Agora) Ayarları
export const APP_CONFIG = {
  appName: 'ZYNK CHAT',
  requiredHoursToCreateRoom: 24,
};

export const AGORA_CONFIG = {
  provider: 'agora' as const,
  appId: 'BURAYA_AGORA_APP_ID_GIRIN',
  enableNoiseSuppression: true,
  enableEchoCancellation: true,
};
