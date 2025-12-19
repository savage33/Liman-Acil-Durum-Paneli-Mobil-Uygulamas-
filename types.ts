
export enum EmergencyType {
  AMBULANCE = 'AMBULANCE',
  SECURITY = 'SECURITY',
  OHS = 'OHS', // İş Sağlığı ve Güvenliği
  FIRE = 'FIRE'
}

export type UserRole = 'WORKER' | EmergencyType | 'INFO_SYSTEM';

export interface EmergencySignal {
  id: string;
  type: EmergencyType;
  timestamp: number;
  location: {
    lat: number;
    lng: number;
  };
  phone: string;
  voiceUrl?: string;
  status: 'SENT' | 'RECEIVED' | 'RESPONDED';
  responderName?: string;
  respondedAt?: number;
  isArchived?: boolean; // UI'dan gizlemek ama veritabanında tutmak için
}

export interface EmergencyConfig {
  label: string;
  icon: string;
  color: string;
  bgColor: string;
  borderColor: string;
}
