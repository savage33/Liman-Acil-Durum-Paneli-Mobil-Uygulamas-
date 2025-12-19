
import React, { useState, useEffect, useMemo } from 'react';
import { EmergencySignal, EmergencyType } from '../types';
import { signalService } from '../services/signalService';
import { EMERGENCY_CONFIGS } from '../constants';

export const HistoryView: React.FC = () => {
  const [history, setHistory] = useState<EmergencySignal[]>([]);
  const [filterType, setFilterType] = useState<string>('ALL');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [showArchived, setShowArchived] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState('');

  const loadData = () => {
    setHistory(signalService.getSignals(true));
  };

  useEffect(() => {
    loadData();
    signalService.onSignalReceived(loadData);
  }, []);

  const filteredData = useMemo(() => {
    return history.filter(s => {
      const typeMatch = filterType === 'ALL' || s.type === filterType;
      const statusMatch = filterStatus === 'ALL' || s.status === filterStatus;
      const archiveMatch = showArchived ? s.isArchived : !s.isArchived;
      const searchMatch = s.phone.includes(searchQuery) || 
                          (s.responderName?.toLowerCase().includes(searchQuery.toLowerCase()));
      return typeMatch && statusMatch && archiveMatch && searchMatch;
    });
  }, [history, filterType, filterStatus, showArchived, searchQuery]);

  return (
    <div className="max-w-6xl mx-auto p-4 space-y-6">
      <header className="bg-slate-900 p-8 rounded-[2.5rem] text-white shadow-2xl">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-black italic uppercase tracking-tighter">BİLGİ SİSTEMİ</h1>
            <p className="text-slate-400 text-sm font-medium">Liman Genel Veritabanı ve Çağrı Geçmişi</p>
          </div>
          <div className="flex gap-2">
             <button 
              onClick={() => setShowArchived(!showArchived)}
              className={`px-4 py-2 rounded-xl text-[10px] font-black tracking-widest transition-all border-2 ${showArchived ? 'bg-amber-600 border-amber-500 text-white' : 'bg-slate-800 border-slate-700 text-slate-300'}`}
            >
              {showArchived ? '📂 AKTİF ÇAĞRILAR' : '📁 ARŞİVİ AÇ'}
            </button>
            <button 
              onClick={() => { if(confirm("Mevcut aktif çağrıları arşive taşımak istiyor musunuz?")) signalService.archiveAll(); }}
              className="bg-indigo-600 hover:bg-indigo-500 px-4 py-2 rounded-xl text-[10px] font-black text-white tracking-widest border-2 border-indigo-500 shadow-lg shadow-indigo-500/20"
            >
              EKRANI TEMİZLE
            </button>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Birim Filtresi</label>
            <select 
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-xs font-bold focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              <option value="ALL">Tüm Birimler</option>
              {Object.entries(EMERGENCY_CONFIGS).map(([key, config]) => (
                <option key={key} value={key}>{config.icon} {config.label}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Durum Filtresi</label>
            <select 
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-xs font-bold focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              <option value="ALL">Tüm Durumlar</option>
              <option value="SENT">Beklemede</option>
              <option value="RESPONDED">Müdahale Edildi</option>
            </select>
          </div>
          <div className="md:col-span-2 space-y-1">
            <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Hızlı Arama</label>
            <input 
              type="text"
              placeholder="Tel No veya Personel Ara..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-xs font-bold focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>
        </div>
      </header>

      <div className="bg-white rounded-[2.5rem] shadow-xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="p-5 text-[10px] font-black uppercase text-slate-400">Birim & Tarih</th>
                <th className="p-5 text-[10px] font-black uppercase text-slate-400">Çağrı Sahibi</th>
                <th className="p-5 text-[10px] font-black uppercase text-slate-400 text-center">Harita</th>
                <th className="p-5 text-[10px] font-black uppercase text-slate-400">Müdahale Kaydı</th>
                <th className="p-5 text-[10px] font-black uppercase text-slate-400 text-right">Durum</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredData.length === 0 ? (
                <tr><td colSpan={5} className="p-20 text-center text-slate-400 italic font-medium">Kriterlere uygun kayıt bulunamadı.</td></tr>
              ) : (
                filteredData.map(s => {
                  const config = EMERGENCY_CONFIGS[s.type];
                  return (
                    <tr key={s.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-5">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{config.icon}</span>
                          <div>
                            <p className="font-black text-slate-800 text-xs tracking-tight">{config.label}</p>
                            <p className="text-[9px] text-slate-500 font-mono">{new Date(s.timestamp).toLocaleString('tr-TR')}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-5 font-mono text-xs font-bold text-slate-700">{s.phone}</td>
                      <td className="p-5 text-center">
                        <a href={`https://www.google.com/maps/dir/?api=1&destination=${s.location.lat},${s.location.lng}`} target="_blank" rel="noopener noreferrer" className="bg-blue-50 text-blue-700 px-3 py-1.5 rounded-lg text-[10px] font-black border border-blue-200 hover:bg-blue-100 transition-colors">YOL TARİFİ</a>
                      </td>
                      <td className="p-5">
                        {s.status === 'RESPONDED' ? (
                          <div className="text-[10px] text-green-700 font-black">{s.responderName}</div>
                        ) : (
                          <div className="text-[10px] text-orange-600 font-bold italic animate-pulse">Yardım Bekleniyor...</div>
                        )}
                      </td>
                      <td className="p-5 text-right">
                        <span className={`px-3 py-1 rounded-lg text-[9px] font-black tracking-tighter ${s.status === 'RESPONDED' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                          {s.status === 'RESPONDED' ? '✓ TAMAMLANDI' : '⚠ AKTİF'}
                        </span>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
