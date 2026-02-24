
import React, { useState } from 'react';
import { Measurement, Customer } from '../types';
import { 
  AlertTriangle, 
  Truck, 
  Calendar, 
  User, 
  ArrowRight, 
  MessageCircle,
  Phone,
  Package,
  Clock,
  History,
  CheckCircle2,
  Waves,
  Hammer,
  RotateCcw,
  Search,
  Check
} from 'lucide-react';

interface Props {
  measurements: Measurement[];
  customers: Customer[];
  type: 'malfunctions' | 'alerts';
  onUpdateMalfunctionStatus?: (measurementId: string, status: 'pendente' | 'resolvido') => void;
  onUpdateAlertStatus?: (measurementId: string, status: 'pendente' | 'resolvido') => void;
}

export const MaintenanceIssues: React.FC<Props> = ({ 
  measurements, 
  customers, 
  type, 
  onUpdateMalfunctionStatus,
  onUpdateAlertStatus
}) => {
  const [activeTab, setActiveTab] = useState<'pendente' | 'resolvido'>('pendente');
  const [searchTerm, setSearchTerm] = useState('');

  const isMalfunction = type === 'malfunctions';

  // Filtrar por tipo (Avaria ou Alerta Logístico)
  const allIssues = measurements
    .filter(m => isMalfunction ? !!m.malfunctions : !!m.internalAlerts)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  // Filtrar por Status e Termo de Busca
  const filteredIssues = allIssues.filter(m => {
    const cust = customers.find(c => c.pools.some(p => p.id === m.poolId));
    const content = isMalfunction ? m.malfunctions : m.internalAlerts;
    const matchesSearch = cust?.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         content?.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Obter status atual dependendo do tipo
    const currentStatus = isMalfunction 
      ? (m.malfunctionStatus || 'pendente') 
      : (m.alertStatus || 'pendente');

    return currentStatus === activeTab && matchesSearch;
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-20">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-4xl font-black text-blue-900 tracking-tight uppercase italic">
            {isMalfunction ? 'Registo de ' : 'Gestão de '} 
            <span className={isMalfunction ? 'text-red-600' : 'text-orange-500'}>
              {isMalfunction ? 'Avarias' : 'Alertas'}
            </span>
          </h2>
          <p className="text-gray-500 font-medium italic">
            {isMalfunction 
              ? 'Problemas técnicos detetados em campo que requerem reparação.' 
              : 'Notas logísticas privadas para preparação das próximas visitas.'}
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Pesquisar..." 
              className="pl-12 pr-6 py-4 bg-white border border-gray-100 rounded-2xl text-sm font-bold shadow-sm outline-none focus:ring-2 focus:ring-blue-500"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>

          <div className={`p-4 rounded-3xl border shadow-sm flex items-center gap-3 bg-white ${isMalfunction ? 'border-red-100' : 'border-orange-100'}`}>
             <div className={`p-3 rounded-2xl text-white ${isMalfunction ? 'bg-red-600' : 'bg-orange-500'}`}>
                {isMalfunction ? <AlertTriangle size={24} /> : <Truck size={24} />}
             </div>
             <div>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Total</p>
                <p className="text-xl font-black text-gray-900">{filteredIssues.length}</p>
             </div>
          </div>
        </div>
      </header>

      {/* Tabs para Avarias ou Alertas */}
      <div className="flex bg-gray-100 p-1.5 rounded-[28px] w-fit shadow-inner">
         <button 
          onClick={() => setActiveTab('pendente')}
          className={`px-8 py-4 rounded-[22px] flex items-center gap-3 text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'pendente' ? 'bg-white text-blue-900 shadow-md scale-105' : 'text-gray-400 hover:text-gray-600'}`}
         >
            {isMalfunction ? <AlertTriangle size={14} className="text-red-500" /> : <Clock size={14} className="text-orange-500" />} 
            Pendentes ({allIssues.filter(m => (isMalfunction ? m.malfunctionStatus : m.alertStatus) !== 'resolvido').length})
         </button>
         <button 
          onClick={() => setActiveTab('resolvido')}
          className={`px-8 py-4 rounded-[22px] flex items-center gap-3 text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'resolvido' ? 'bg-white text-green-600 shadow-md scale-105' : 'text-gray-400 hover:text-gray-600'}`}
         >
            <CheckCircle2 size={14} /> Resolvidos ({allIssues.filter(m => (isMalfunction ? m.malfunctionStatus : m.alertStatus) === 'resolvido').length})
         </button>
      </div>

      {filteredIssues.length === 0 ? (
        <div className="py-40 text-center bg-white rounded-[56px] border-4 border-dashed border-gray-50 flex flex-col items-center">
           <div className="bg-gray-50 p-8 rounded-full mb-6">
              {activeTab === 'pendente' ? <CheckCircle2 size={64} className="text-green-200" /> : <History size={64} className="text-gray-100" />}
           </div>
           <h3 className="text-2xl font-black text-gray-300 uppercase italic">
             {activeTab === 'pendente' ? `Sem ${isMalfunction ? 'avarias' : 'alertas'} pendentes` : 'Histórico vazio'}
           </h3>
           <p className="text-gray-400 font-bold mt-2">Nenhum registo encontrado para os filtros atuais.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {filteredIssues.map(m => {
            const cust = customers.find(c => c.pools.some(p => p.id === m.poolId));
            const pool = cust?.pools.find(p => p.id === m.poolId);
            const content = isMalfunction ? m.malfunctions : m.internalAlerts;
            const status = isMalfunction ? (m.malfunctionStatus || 'pendente') : (m.alertStatus || 'pendente');
            const isResolved = status === 'resolvido';

            return (
              <div key={m.id} className={`bg-white rounded-[48px] shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl transition-all group flex flex-col ${isResolved ? 'opacity-70 border-green-200' : isMalfunction ? 'hover:border-red-200' : 'hover:border-orange-200'}`}>
                <div className="p-8 flex-1">
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex items-center gap-4">
                      <div className={`p-4 rounded-2xl transition-colors ${
                        isResolved 
                          ? 'bg-green-50 text-green-600' 
                          : isMalfunction ? 'bg-red-50 text-red-600 group-hover:bg-red-600 group-hover:text-white' : 'bg-orange-50 text-orange-600 group-hover:bg-orange-500 group-hover:text-white'
                      }`}>
                        {isResolved ? <CheckCircle2 size={24} /> : isMalfunction ? <AlertTriangle size={24} /> : <Truck size={24} />}
                      </div>
                      <div>
                        <h4 className="text-xl font-black text-blue-900 uppercase italic tracking-tighter">{cust?.name || 'Cliente'}</h4>
                        <div className="flex items-center gap-3 mt-1 opacity-50">
                           <span className="text-[10px] font-black uppercase flex items-center gap-1"><Calendar size={12} /> {new Date(m.date).toLocaleDateString()}</span>
                           <span className="text-[10px] font-black uppercase flex items-center gap-1"><Waves size={12} /> {pool?.name}</span>
                        </div>
                      </div>
                    </div>
                    {isResolved && (
                      <span className="bg-green-100 text-green-700 px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border border-green-200 animate-in zoom-in">
                        Resolvido
                      </span>
                    )}
                  </div>

                  <div className={`p-6 rounded-[32px] border-2 italic font-bold text-sm leading-relaxed ${
                    isResolved 
                      ? 'bg-green-50/20 border-green-50 text-green-900'
                      : isMalfunction ? 'bg-red-50/30 border-red-50 text-red-900' : 'bg-orange-50/30 border-orange-50 text-orange-900'
                  }`}>
                    "{content}"
                  </div>
                </div>

                <footer className="p-4 bg-gray-50 border-t border-gray-100 flex gap-3">
                   <button 
                    onClick={() => {
                      if (isMalfunction) {
                        onUpdateMalfunctionStatus?.(m.id, isResolved ? 'pendente' : 'resolvido');
                      } else {
                        onUpdateAlertStatus?.(m.id, isResolved ? 'pendente' : 'resolvido');
                      }
                    }}
                    className={`flex-[2] py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-sm ${
                      isResolved 
                        ? 'bg-white text-blue-600 border border-blue-100 hover:bg-blue-50' 
                        : 'bg-green-600 text-white hover:bg-green-700 shadow-green-600/20 shadow-lg'
                    }`}
                   >
                     {isResolved ? <RotateCcw size={16} /> : <Check size={16} />}
                     {isResolved ? (isMalfunction ? 'Reabrir Avaria' : 'Reabrir Alerta') : (isMalfunction ? 'Marcar como Resolvida' : 'Concluir Alerta')}
                   </button>
                   
                   <a href={`https://wa.me/${cust?.phone.replace(/\s+/g, '')}`} target="_blank" rel="noopener noreferrer" className="flex-1 bg-white hover:bg-green-600 hover:text-white text-green-600 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all flex items-center justify-center gap-2 border border-green-100">
                     <MessageCircle size={16} /> WhatsApp
                   </a>
                </footer>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
