
import React, { useState, useEffect } from 'react';
import { UserRole, EmergencyType } from './types';
import { WorkerView } from './components/WorkerView';
import { ResponderView } from './components/ResponderView';
import { HistoryView } from './components/HistoryView';

const App: React.FC = () => {
  const [role, setRole] = useState<UserRole>('WORKER');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Sayfa başlığını role göre güncelle
  useEffect(() => {
    document.title = `SecurePort - ${role === 'WORKER' ? 'Personel Paneli' : role + ' Paneli'}`;
  }, [role]);

  const handleRoleChange = (newRole: UserRole) => {
    setRole(newRole);
    setIsSettingsOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 pb-12 font-['Inter']">
      {/* Main Navigation */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-slate-200 p-5 sticky top-0 z-50 shadow-sm">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-lg rotate-3">
              S
            </div>
            <div>
              <span className="font-black text-xl text-slate-900 tracking-tighter italic block leading-none">SECURE<span className="text-indigo-600">PORT</span></span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Liman Güvenlik Ağı</span>
            </div>
          </div>
          
          <button 
            onClick={() => setIsSettingsOpen(true)}
            className="w-12 h-12 flex items-center justify-center rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-all active:scale-90 text-2xl shadow-sm"
          >
            ⚙️
          </button>
        </div>
      </nav>

      <main className="animate-in fade-in slide-in-from-bottom-4 duration-700">
        {role === 'WORKER' ? (
          <WorkerView />
        ) : role === 'INFO_SYSTEM' ? (
          <HistoryView />
        ) : (
          <ResponderView role={role} />
        )}
      </main>

      {/* Identity & Settings Modal */}
      {isSettingsOpen && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/80 backdrop-blur-xl animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-lg rounded-t-[3rem] sm:rounded-[3rem] overflow-hidden shadow-2xl animate-in slide-in-from-bottom-full sm:zoom-in-95 duration-500 border border-white/20">
            <div className="h-1.5 w-12 bg-slate-200 rounded-full mx-auto mt-4 mb-2 sm:hidden" />
            
            <div className="p-8">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h2 className="text-3xl font-black text-slate-900 uppercase italic tracking-tighter">KİMLİK AYARLARI</h2>
                  <p className="text-slate-500 text-sm font-medium">Uygulamayı hangi birim adına kullanıyorsunuz?</p>
                </div>
                <button 
                  onClick={() => setIsSettingsOpen(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-500 w-10 h-10 rounded-full flex items-center justify-center transition-colors font-bold"
                >
                  ✕
                </button>
              </div>
              
              <div className="space-y-6">
                <div className="grid grid-cols-1 gap-4">
                  <button 
                    onClick={() => handleRoleChange('WORKER')}
                    className={`group w-full p-6 rounded-[2rem] border-2 flex items-center justify-between transition-all ${role === 'WORKER' ? 'border-indigo-600 bg-indigo-50/50' : 'border-slate-100 bg-slate-50 hover:border-slate-200'}`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-3xl shadow-sm border border-slate-100 group-hover:scale-110 transition-transform">👷</div>
                      <div className="text-left">
                        <span className="block font-black text-lg text-slate-900 uppercase tracking-tight">Liman Personeli</span>
                        <span className="text-xs text-slate-500 font-medium">Acil durum çağrısı yapabilir</span>
                      </div>
                    </div>
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${role === 'WORKER' ? 'border-indigo-600 bg-indigo-600' : 'border-slate-300'}`}>
                      {role === 'WORKER' && <div className="w-2 h-2 bg-white rounded-full" />}
                    </div>
                  </button>

                  <button 
                    onClick={() => handleRoleChange('INFO_SYSTEM')}
                    className={`group w-full p-6 rounded-[2rem] border-2 flex items-center justify-between transition-all ${role === 'INFO_SYSTEM' ? 'border-amber-600 bg-amber-50/50' : 'border-slate-100 bg-slate-50 hover:border-slate-200'}`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-3xl shadow-sm border border-slate-100 group-hover:scale-110 transition-transform">📊</div>
                      <div className="text-left">
                        <span className="block font-black text-lg text-slate-900 uppercase tracking-tight">Bilgi Sistemi</span>
                        <span className="text-xs text-slate-500 font-medium">Tüm kayıtları ve arşivi yönetir</span>
                      </div>
                    </div>
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${role === 'INFO_SYSTEM' ? 'border-amber-600 bg-amber-600' : 'border-slate-300'}`}>
                      {role === 'INFO_SYSTEM' && <div className="w-2 h-2 bg-white rounded-full" />}
                    </div>
                  </button>
                </div>

                <div className="relative py-2">
                  <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-100"></div></div>
                  <div className="relative flex justify-center"><span className="bg-white px-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Müdahale Birimleri</span></div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {[
                    { r: EmergencyType.AMBULANCE, label: 'Ambulans', emoji: '🚑', color: 'bg-rose-50 border-rose-100 text-rose-600' },
                    { r: EmergencyType.SECURITY, label: 'Güvenlik', emoji: '🛡️', color: 'bg-blue-50 border-blue-100 text-blue-600' },
                    { r: EmergencyType.OHS, label: 'İSG Birimi', emoji: '🦺', color: 'bg-amber-50 border-amber-100 text-amber-600' },
                    { r: EmergencyType.FIRE, label: 'İtfaiye', emoji: '🔥', color: 'bg-orange-50 border-orange-100 text-orange-600' },
                  ].map((item) => (
                    <button 
                      key={item.r}
                      onClick={() => handleRoleChange(item.r)}
                      className={`p-5 rounded-[1.5rem] border-2 flex flex-col items-center transition-all ${role === item.r ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-50 bg-slate-50 hover:bg-white hover:border-slate-200'}`}
                    >
                      <span className="text-3xl mb-2">{item.emoji}</span>
                      <span className="text-[11px] font-black uppercase tracking-tighter">{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="p-6 bg-slate-50 text-center border-t border-slate-100">
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Yetkisiz girişler loglanmaktadır.</p>
            </div>
          </div>
        </div>
      )}

      <footer className="mt-12 text-center text-slate-400 text-[9px] font-bold uppercase tracking-[0.4em]">
        &copy; 2024 PORT COMMAND SECURE NETWORK
      </footer>
    </div>
  );
};

export default App;
