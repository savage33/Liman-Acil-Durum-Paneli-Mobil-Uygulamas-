
import React, { useState, useEffect, useCallback } from 'react';
import { UserRole, EmergencySignal, EmergencyType } from '../types';
import { signalService } from '../services/signalService';
import { EMERGENCY_CONFIGS } from '../constants';

interface ResponderViewProps {
  role: UserRole;
}

export const ResponderView: React.FC<ResponderViewProps> = ({ role }) => {
  const [signals, setSignals] = useState<EmergencySignal[]>([]);
  const [lastNotificationTime, setLastNotificationTime] = useState(0);
  
  const refreshSignals = useCallback(() => {
    const all = signalService.getSignals();
    const filtered = all.filter(s => s.type === role && !s.isArchived);
    setSignals(filtered);

    // Yeni sinyal kontrolü ve sesli uyarı simülasyonu
    const newest = filtered[0];
    if (newest && newest.status === 'SENT' && newest.timestamp > lastNotificationTime) {
      setLastNotificationTime(newest.timestamp);
      // Gerçek sistemde burada tarayıcı sesi çalınır
      if (window.navigator.vibrate) window.navigator.vibrate([500, 200, 500]);
    }
  }, [role, lastNotificationTime]);

  useEffect(() => {
    refreshSignals();
    signalService.onSignalReceived(refreshSignals);
  }, [refreshSignals]);

  const handleAction = async (id: string) => {
    try {
      await signalService.respondToSignal(id, `${role} Ekibi-1`);
      // Gerçek sistemde burada backend'e 'Müdahale Başladı' bilgisi gider
    } catch (e) {
      alert("Hata: Kayıt güncellenemedi.");
    }
  };

  const config = role !== 'WORKER' && role !== 'INFO_SYSTEM' ? EMERGENCY_CONFIGS[role as EmergencyType] : null;

  return (
    <div className="max-w-3xl mx-auto p-4 space-y-6">
      <header className={`p-8 rounded-[2.5rem] text-white ${config?.bgColor || 'bg-slate-900'} shadow-2xl relative overflow-hidden`}>
        <div className="relative z-10 flex justify-between items-center">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2 h-2 bg-white rounded-full animate-ping" />
              <span className="text-[10px] font-black tracking-[0.3em] opacity-70">CANLI TAKİP SİSTEMİ</span>
            </div>
            <h1 className="text-4xl font-black italic tracking-tighter uppercase">{role} PANELİ</h1>
            <p className="text-sm opacity-80 font-medium">Liman Sorumluluk Alanı: Sektör-B</p>
          </div>
          <span className="text-6xl drop-shadow-xl">{config?.icon}</span>
        </div>
        <div className="absolute -bottom-10 -right-10 text-[12rem] opacity-10 pointer-events-none">{config?.icon}</div>
      </header>

      <div className="space-y-4">
        {signals.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-[2.5rem] border-2 border-dashed border-slate-200">
            <div className="text-5xl mb-4 opacity-20">📡</div>
            <p className="text-slate-400 font-bold italic uppercase tracking-widest text-xs">Aktif yardım çağrısı bekleniyor...</p>
          </div>
        ) : (
          signals.map((signal) => (
            <div key={signal.id} className={`bg-white p-6 rounded-[2.5rem] shadow-xl border border-slate-100 flex flex-col lg:flex-row gap-6 justify-between items-center transition-all ${signal.status === 'RESPONDED' ? 'opacity-60 grayscale-[0.5]' : 'ring-2 ring-red-500 ring-offset-4 animate-in fade-in slide-in-from-top-4'}`}>
              
              <div className="flex-1 w-full space-y-4">
                <div className="flex items-center justify-between">
                  <span className={`text-[10px] font-black px-3 py-1 rounded-full ${signal.status === 'RESPONDED' ? 'bg-green-100 text-green-700' : 'bg-red-600 text-white animate-pulse'}`}>
                    {signal.status === 'RESPONDED' ? '✓ MÜDAHALE EDİLDİ' : '⚠ ACİL YARDIM TALEBİ'}
                  </span>
                  <span className="text-slate-400 text-[10px] font-mono font-bold tracking-widest">{new Date(signal.timestamp).toLocaleString('tr-TR')}</span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <p className="text-[9px] text-slate-400 uppercase font-black tracking-widest mb-1">Çağrı Sahibi</p>
                    <p className="font-mono text-sm font-bold text-slate-900">{signal.phone}</p>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <p className="text-[9px] text-slate-400 uppercase font-black tracking-widest mb-1">Sinyal ID</p>
                    <p className="font-mono text-xs font-bold text-slate-500">#{signal.id.toUpperCase()}</p>
                  </div>
                </div>

                <a 
                  href={`https://www.google.com/maps/dir/?api=1&destination=${signal.location.lat},${signal.location.lng}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-3 w-full bg-slate-900 text-white py-4 rounded-2xl text-sm font-black shadow-xl hover:bg-slate-800 transition-all active:scale-95"
                >
                  📍 NAVİGASYONU BAŞLAT
                </a>
              </div>
              
              <div className="w-full lg:w-72 shrink-0 space-y-3">
                {signal.voiceUrl && (
                  <div className="bg-indigo-50/50 p-4 rounded-[1.5rem] border border-indigo-100">
                    <p className="text-[9px] text-indigo-600 font-black mb-2 uppercase tracking-widest flex items-center gap-2">
                      <span className="animate-pulse">🎙️</span> Sesli Durum Raporu
                    </p>
                    <audio controls src={signal.voiceUrl} className="w-full h-8" />
                  </div>
                )}
                
                {signal.status !== 'RESPONDED' ? (
                  <button 
                    onClick={() => handleAction(signal.id)}
                    className="w-full bg-emerald-600 text-white font-black py-5 px-6 rounded-[1.5rem] shadow-lg shadow-emerald-600/20 hover:bg-emerald-700 active:scale-95 transition-all text-xs uppercase tracking-widest"
                  >
                    ÇAĞRIYI KABUL ET VE GİT
                  </button>
                ) : (
                  <div className="text-center p-4 bg-green-50 rounded-[1.5rem] border border-green-200">
                    <p className="text-[9px] text-green-600 font-black uppercase tracking-widest mb-1">Müdahale Kaydı</p>
                    <p className="text-sm font-black text-green-900 italic">{signal.responderName}</p>
                    <p className="text-[10px] text-green-600 font-mono mt-1">{new Date(signal.respondedAt!).toLocaleTimeString()}</p>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
