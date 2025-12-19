
import { EmergencyType, EmergencyConfig } from './types';

export const EMERGENCY_CONFIGS: Record<EmergencyType, EmergencyConfig> = {
  [EmergencyType.AMBULANCE]: {
    label: 'AMBULANS',
    icon: '🚑',
    color: 'text-rose-500',
    bgColor: 'bg-rose-600',
    borderColor: 'border-rose-800'
  },
  [EmergencyType.SECURITY]: {
    label: 'GÜVENLİK',
    icon: '🛡️',
    color: 'text-blue-500',
    bgColor: 'bg-blue-600',
    borderColor: 'border-blue-800'
  },
  [EmergencyType.OHS]: {
    label: 'İSG PERSONELİ',
    icon: '🦺',
    color: 'text-amber-500',
    bgColor: 'bg-amber-500',
    borderColor: 'border-amber-700'
  },
  [EmergencyType.FIRE]: {
    label: 'İTFAİYE',
    icon: '🔥',
    color: 'text-orange-500',
    bgColor: 'bg-orange-600',
    borderColor: 'border-orange-800'
  }
};
