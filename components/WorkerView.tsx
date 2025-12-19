
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { EmergencyType, EmergencySignal } from '../types';
import { EmergencyButton } from './EmergencyButton';
import { VoiceRecorder } from './VoiceRecorder';
import { signalService } from '../services/signalService';
import { EMERGENCY_CONFIGS } from '../constants';

export const WorkerView: React.FC = () => {
  const [activeSignals, setActiveSignals] = useState<Record<string, EmergencySignal>>({});
  const [loadingType, setLoadingType] = useState<EmergencyType | null>(null);
  const [isOnline, setIsOnline] = useState(true);
  const [userPhone] = useState(`05${Math.floor(Math.random() * 900 + 100)} ${Math.floor(Math.random() * 90 + 10)} ${Math.floor(Math.random() * 90 + 10)}`);
  
  const loadingTypeRef = useRef<EmergencyType | null>(null);
  const DEFAULT_LAT = 40.7589;
  const DEFAULT_LNG = 29.8000;

  const refreshActiveSignals = useCallback(() => {
    const all = signalService.getSignals(false);
    const now = Date.now();
    const mapped: Record<string, EmergencySignal> = {};
    
    all.forEach(sig => {
      // Sadece son 30 dakika ve arşivlenmemiş olanları aktif kabul et
      if (now - sig.timestamp < 1800000 && !sig.isArchived) {
        mapped[sig.type] = sig;
      }
    });
    
    setActiveSignals(mapped);
  }, []);

  useEffect(() => {
    refreshActiveSignals();
    const unsubscribe = signalService.onSignalReceived(refreshActiveSignals);
    
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      unsubscribe();
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [refreshActiveSignals]);

  const createAndSendSignal = async (type: EmergencyType, lat: number, lng: number) => {
    if (loadingTypeRef.current !== type) return;

    const newSignal: EmergencySignal = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      timestamp: Date.now(),
      location: { lat, lng },
      phone: userPhone,
      status: 'SENT'
    };

    try {
      await signalService.sendSignal(newSignal);
      refreshActiveSignals();
    } catch (e) {
      console.error("Signal send error", e);
    } finally {
      loadingTypeRef.current = null;
      setLoadingType(null);
    }
  };

  const handleEmergencyCall = async (type: EmergencyType) => {
    if (loadingType || !isOnline) return;
    
    setLoadingType(type);
    loadingTypeRef.current = type;
    
    const timeoutId = window.setTimeout(() => {
      if (loadingTypeRef.current === type) {
        createAndSendSignal(type, DEFAULT_LAT, DEFAULT_LNG);
      }
    }, 4000);

    if (!navigator.geolocation) {
      window.clearTimeout(timeoutId);
      createAndSendSignal(type, DEFAULT_LAT, DEFAULT_LNG);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        window.clearTimeout(timeoutId);
        createAndSendSignal(type, pos.coords.latitude, pos.coords.longitude);
      },
      (err) => {
        window.clearTimeout(timeoutId);
        createAndSendSignal(type, DEFAULT_LAT, DEFAULT_LNG);
      },
      { enableHighAccuracy: true, timeout: 3500 }
    );
  };

  const addVoice = async (type: EmergencyType, url: string) => {
    const current = activeSignals[type];
    if (current) {
      const updated = { ...current, voiceUrl: url };
      await signalService.sendSignal(updated);
      refreshActiveSignals();
    }
  };

  const handleReset = () => {
    if(confirm("Tüm çağrıları kapatmak ve ekranı temizlemek istiyor musunuz?")) {
      signalService.archiveAll();
      // Önce state'i boşaltarak arayüzü anında temizle
      setActiveSignals({});
      // Kısa bir süre sonra veritabanıyla tam senkron ol
      setTimeout(refreshActiveSignals, 100);
    }
  };

  const types = [EmergencyType.AMBULANCE, EmergencyType.SECURITY, EmergencyType.OHS, EmergencyType.FIRE];

  return (
    <div className="max-w-md mx-auto p-6 space-y-6">
      {/* Network Status Header */}
      <div className={`border p-3 rounded-2xl flex items-center justify-between shadow-sm transition-colors ${isOnline ? 'bg-emerald-50 border-emerald-100' : 'bg-red-50 border-red-100'}`}>
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`} />
          <span className={`text-[10px] font-black uppercase tracking-widest ${isOnline ? 'text-emerald-600' : 'text-red-600'}`}>
            {isOnline ? 'BAĞLANTI AKTİF' : 'ÇEVRİMDIŞI'}
          </span>
        </div>
        <span className="text-[10px] font-mono font-bold text-slate-400">{userPhone}</span>
      </div>

      <header className="text-center py-2">
        <h1 className="text-3xl font-black text-slate-900 uppercase tracking-tighter italic leading-none">
          ACİL DURUM<br/><span className="text-indigo-600">PANELİ</span>
        </h1>
        <p className="text-slate-500 text-[11px] mt-3 font-medium px-4">Çağrı başlatmak için butona <span className="text-slate-900 font-bold underline decoration-indigo-500">1 saniye basılı tutun.</span></p>
      </header>

      <div className="grid grid-cols-2 gap-5">
        {types.map((type) => {
          const signal = activeSignals[type];
          const config = EMERGENCY_CONFIGS[type];
          
          // Eğer sinyal varsa buton yerine bilgi kartı göster
          if (signal && !signal.isArchived) {
            return (
              <div 
                key={type} 
                className="col-span-1 bg-white border-2 border-slate-100 rounded-[2.5rem] p-5 flex flex-col justify-between shadow-xl animate-in zoom-in-95 duration-500 min-h-[176px]"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-4xl drop-shadow-sm">{config.icon}</span>
                    <span className="w-2.5 h-2.5 bg-red-600 rounded-full animate-ping" />
                  </div>
                  
                  <div className="space-y-1">
                    <h3 className={`font-black text-[10px] ${config.color} uppercase tracking-tighter leading-none`}>
                      {config.label}<br/>ÇAĞRISI YAPILDI
                    </h3>
                    <div className="pt-2 border-t border-slate-50">
                      <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Sinyal Zamanı:</p>
                      <p className="text-[10px] text-slate-800 font-mono font-black">{new Date(signal.timestamp).toLocaleTimeString('tr-TR')}</p>
                      <p className="text-[9px] font-black mt-2 inline-block px-2 py-0.5 rounded-lg bg-red-50 text-red-600 uppercase">
                        {signal.status === 'SENT' ? '⏳ İletildi' : '✅ Müdahale'}
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="mt-3">
                  {signal.voiceUrl ? (
                    <div className="text-[9px] text-emerald-700 font-black bg-emerald-50 py-2 px-1 rounded-xl text-center border border-emerald-100">
                      SES KAYDI EKLENDİ ✓
                    </div>
                  ) : (
                    <VoiceRecorder onRecordingComplete={(url) => addVoice(type, url)} />
                  )}
                </div>
              </div>
            );
          }

          // Sinyal yoksa normal butonu göster
          return (
            <div key={type} className="relative">
              <EmergencyButton 
                type={type} 
                onConfirm={handleEmergencyCall} 
                disabled={loadingType !== null || !isOnline}
              />
              {loadingType === type && (
                <div className="absolute inset-0 bg-white/80 backdrop-blur-[2px] rounded-[2.5rem] flex flex-col items-center justify-center z-20">
                  <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-2" />
                  <span className="text-[9px] font-black text-indigo-900 tracking-widest animate-pulse">KONUM ALINIYOR</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Ekranı Sıfırla Tuşu */}
      {Object.keys(activeSignals).length > 0 && (
        <button 
          onClick={handleReset}
          className="w-full py-5 bg-slate-900 text-white font-black rounded-[2rem] shadow-2xl hover:bg-slate-800 transition-all uppercase text-xs tracking-[0.2em] active:scale-95 border-b-4 border-slate-700"
        >
          EKRANI SIFIRLA
        </button>
      )}

      <div className="pt-4 flex flex-col items-center gap-2 opacity-20">
        <div className="w-12 h-1 bg-slate-400 rounded-full" />
        <p className="text-[8px] font-black uppercase tracking-[0.3em] text-slate-500 text-center leading-relaxed">
          SECURE PORT TERMINAL NETWORK<br/>SYSTEM VERSION 2.0.1
        </p>
      </div>
    </div>
  );
};
