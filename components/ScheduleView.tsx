
import React, { useState, useMemo, useEffect } from 'react';
import { Customer, MaintenanceFrequency, Measurement, VisitStatusRecord, VisitStatus } from '../types';
import { 
  CalendarDays, 
  ChevronLeft, 
  ChevronRight, 
  Clock, 
  MapPin, 
  CheckCircle2,
  AlertCircle,
  LayoutGrid,
  List as ListIcon,
  Check,
  Zap,
  Calendar,
  Search,
  MessageCircle,
  Phone,
  X,
  ClipboardList,
  Ban,
  MoreVertical,
  Truck,
  Droplets,
  Navigation,
  CheckCircle,
  Settings,
  ArrowRight,
  ExternalLink,
  Waves,
  Sparkles,
  Filter,
  Activity,
  Trophy,
  Target,
  ChevronDown,
  AlertTriangle,
  FlaskConical,
  Wrench,
  History,
  Wallet
} from 'lucide-react';

interface Props {
  customers: Customer[];
  measurements: Measurement[];
  manualStatuses: VisitStatusRecord[];
  onUpdateVisitStatus: (record: VisitStatusRecord) => void;
  onRecordService?: (poolId: string) => void;
  onViewHistory?: (customerId: string) => void;
}

type ViewMode = 'focus' | 'table';

export const ScheduleView: React.FC<Props> = ({ customers, measurements, manualStatuses, onUpdateVisitStatus, onRecordService, onViewHistory }) => {
  const [viewMode, setViewMode] = useState<ViewMode>('focus');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDayIndex, setSelectedDayIndex] = useState(new Date().getDay() || 7 - 1);
  const [statusModal, setStatusModal] = useState<{ poolId: string, date: string, name: string } | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const daysOfWeek = [
    { id: 1, label: 'Segunda', short: 'SEG' },
    { id: 2, label: 'Terça', short: 'TER' },
    { id: 3, label: 'Quarta', short: 'QUA' },
    { id: 4, label: 'Quinta', short: 'QUI' },
    { id: 5, label: 'Sexta', short: 'SEX' },
    { id: 6, label: 'Sábado', short: 'SAB' },
    { id: 7, label: 'Domingo', short: 'DOM' },
  ];

  const currentWeekDays = useMemo(() => {
    const startOfWeek = new Date(currentDate);
    const day = startOfWeek.getDay() || 7;
    startOfWeek.setDate(startOfWeek.getDate() - day + 1);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(startOfWeek);
      d.setDate(d.getDate() + i);
      return d;
    });
  }, [currentDate]);

  const getVisitStatus = (poolId: string, date: Date): VisitStatus => {
    const dateStr = date.toISOString().split('T')[0];
    const hasMeasurement = measurements.some(m => {
      const mDate = new Date(m.date).toISOString().split('T')[0];
      return m.poolId === poolId && mDate === dateStr;
    });
    if (hasMeasurement) return 'realizado';
    const manual = manualStatuses.find(s => s.poolId === poolId && s.date === dateStr);
    if (manual) return manual.status;
    
    const today = new Date();
    today.setHours(0,0,0,0);
    const checkDate = new Date(date);
    checkDate.setHours(0,0,0,0);
    
    if (checkDate < today) return 'atrasado';
    return 'pendente';
  };

  const isScheduledOnDate = (customer: Customer, date: Date) => {
    if (!customer.maintenanceStartDate) return false;
    const startDate = new Date(customer.maintenanceStartDate);
    startDate.setHours(0, 0, 0, 0);
    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);
    if (targetDate < startDate) return false;
    
    const dayOfWeek = date.getDay() || 7;
    if (customer.maintenanceDay !== dayOfWeek) return false;
    
    if (customer.maintenanceFrequency === 'semanal') return true;
    if (customer.maintenanceFrequency === 'quinzenal') {
        const diffWeeks = Math.floor(Math.abs(date.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24 * 7));
        return diffWeeks % 2 === 0;
    }
    if (customer.maintenanceFrequency === 'mensal') {
        return date.getDate() === startDate.getDate() || (date.getDate() <= 7 && startDate.getDate() <= 7);
    }
    return false;
  };

  const moveDate = (amount: number) => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + (amount * 7));
    setCurrentDate(newDate);
  };

  const getStatusConfig = (status: VisitStatus) => {
    switch (status) {
      case 'realizado': return { label: 'Concluído', color: 'text-green-600', bg: 'bg-green-500', border: 'border-green-100', icon: <CheckCircle size={16} /> };
      case 'cancelado': return { label: 'Cancelado', color: 'text-gray-400', bg: 'bg-gray-400', border: 'border-gray-200', icon: <Ban size={16} /> };
      case 'adiado': return { label: 'Adiado', color: 'text-orange-500', bg: 'bg-orange-500', border: 'border-orange-100', icon: <Calendar size={16} /> };
      case 'atrasado': return { label: 'Atrasado', color: 'text-red-600', bg: 'bg-red-600', border: 'border-red-100', icon: <AlertCircle size={16} /> };
      default: return { label: 'Pendente', color: 'text-blue-600', bg: 'bg-blue-600', border: 'border-blue-100', icon: <Clock size={16} /> };
    }
  };

  const dayVisits = useMemo(() => {
    const date = currentWeekDays[selectedDayIndex];
    if (!date) return [];
    return customers.filter(c => isScheduledOnDate(c, date) && c.name.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [selectedDayIndex, currentWeekDays, customers, searchTerm, measurements, manualStatuses]);

  const dayStats = useMemo(() => {
    return currentWeekDays.map(date => {
      const visits = customers.filter(c => isScheduledOnDate(c, date));
      const finished = visits.filter(v => getVisitStatus(v.pools[0].id, date) === 'realizado').length;
      return { total: visits.length, finished };
    });
  }, [currentWeekDays, customers, measurements, manualStatuses]);

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-20">
      
      {/* Header Operational */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-white p-8 rounded-[48px] shadow-sm border border-gray-100">
        <div>
           <div className="flex items-center gap-3 mb-1">
              <div className="bg-blue-900 p-2 rounded-xl text-white"><CalendarDays size={20} /></div>
              <h2 className="text-3xl font-black text-blue-900 tracking-tighter uppercase italic">Agenda <span className="text-orange-500">Pro</span></h2>
           </div>
           <p className="text-gray-400 font-bold text-[10px] uppercase tracking-widest ml-12">Semana {currentWeekDays[0]?.toLocaleDateString('pt-PT', { day: '2-digit', month: 'short' })} - {currentWeekDays[6]?.toLocaleDateString('pt-PT', { day: '2-digit', month: 'short' })}</p>
        </div>

        <div className="flex items-center gap-3">
           <div className="flex bg-gray-100 p-1 rounded-2xl">
              <button onClick={() => setViewMode('focus')} className={`px-5 py-2.5 rounded-xl text-[9px] font-black uppercase transition-all ${viewMode === 'focus' ? 'bg-white text-blue-900 shadow-sm' : 'text-gray-400'}`}>Foco Dia</button>
              <button onClick={() => setViewMode('table')} className={`px-5 py-2.5 rounded-xl text-[9px] font-black uppercase transition-all ${viewMode === 'table' ? 'bg-white text-blue-900 shadow-sm' : 'text-gray-400'}`}>Tabela</button>
           </div>
           <div className="flex items-center gap-2 bg-blue-900 text-white p-1 rounded-2xl shadow-lg">
              <button onClick={() => moveDate(-1)} className="p-2 hover:bg-white/10 rounded-xl"><ChevronLeft size={18} /></button>
              <button onClick={() => moveDate(1)} className="p-2 hover:bg-white/10 rounded-xl"><ChevronRight size={18} /></button>
           </div>
        </div>
      </div>

      {viewMode === 'focus' ? (
        <div className="space-y-8">
           {/* Barra de Navegação de Dias - Horizontal */}
           <div className="flex gap-3 overflow-x-auto pb-4 no-scrollbar">
              {currentWeekDays.map((date, idx) => {
                const isActive = selectedDayIndex === idx;
                const stats = dayStats[idx];
                const isToday = date.toDateString() === new Date().toDateString();
                
                return (
                  <button 
                    key={idx}
                    onClick={() => setSelectedDayIndex(idx)}
                    className={`flex-1 min-w-[100px] p-6 rounded-[32px] border-2 transition-all relative overflow-hidden flex flex-col items-center gap-1 ${isActive ? 'bg-blue-600 border-blue-600 text-white shadow-xl scale-105' : 'bg-white border-gray-50 text-gray-400 hover:border-blue-100'}`}
                  >
                    {isToday && !isActive && <div className="absolute top-2 right-2 w-2 h-2 bg-orange-500 rounded-full animate-pulse" />}
                    <span className="text-[9px] font-black uppercase tracking-widest leading-none mb-1">{daysOfWeek[idx].short}</span>
                    <span className="text-2xl font-black italic leading-none">{date.getDate()}</span>
                    
                    {stats.total > 0 && (
                      <div className="mt-3 w-full bg-black/10 h-1 rounded-full overflow-hidden">
                        <div className={`h-full bg-white transition-all`} style={{ width: `${(stats.finished / stats.total) * 100}%` }} />
                      </div>
                    )}
                  </button>
                );
              })}
           </div>

           {/* Lista de Foco do Dia Selecionado */}
           <div className="space-y-6">
              <div className="flex justify-between items-center px-4">
                 <h3 className="text-xl font-black text-blue-900 uppercase italic">Serviços de {daysOfWeek[selectedDayIndex].label}</h3>
                 <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300" size={14} />
                    <input 
                      type="text" 
                      placeholder="Filtrar..."
                      className="pl-10 pr-4 py-2 bg-white rounded-xl border border-gray-100 text-[10px] font-bold outline-none"
                      value={searchTerm}
                      onChange={e => setSearchTerm(e.target.value)}
                    />
                 </div>
              </div>

              {dayVisits.length === 0 ? (
                <div className="py-32 text-center bg-white rounded-[48px] border-2 border-dashed border-gray-100 flex flex-col items-center opacity-30">
                   <Sparkles size={48} className="mb-4 text-gray-200" />
                   <p className="text-xs font-black uppercase tracking-widest">Sem serviços agendados para este dia</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6">
                   {dayVisits.map(v => {
                     const status = getVisitStatus(v.pools[0].id, currentWeekDays[selectedDayIndex]);
                     const config = getStatusConfig(status);
                     
                     const poolMeasurements = measurements
                        .filter(m => m.poolId === v.pools[0].id)
                        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
                     
                     const pendingMalfunction = poolMeasurements.find(m => !!m.malfunctions && m.malfunctionStatus !== 'resolvido');
                     const pendingAlert = poolMeasurements.find(m => !!m.internalAlerts && m.alertStatus !== 'resolvido');
                     const isPaymentUpToDate = v.paymentStatus === 'pago';

                     return (
                       <div key={v.id} className={`group bg-white rounded-[40px] border-2 transition-all p-8 flex flex-col md:flex-row items-center gap-8 relative overflow-hidden ${status === 'realizado' ? 'border-green-100 opacity-60' : 'border-gray-50 shadow-sm hover:shadow-2xl hover:border-blue-100'}`}>
                          <div className={`absolute left-0 top-0 h-full w-2 ${config.bg}`} />
                          
                          <div className="flex-1 w-full">
                             <div className="flex justify-between items-start mb-6">
                                <div>
                                   <div className="flex items-center gap-3 mb-1">
                                      <h4 className="text-2xl font-black text-blue-900 uppercase italic leading-none">{v.name}</h4>
                                      <span className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest border ${config.border} ${config.bg.replace('bg-', 'text-')} bg-white shadow-sm`}>
                                         {config.label}
                                      </span>
                                   </div>
                                   <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                      <MapPin size={12} className="text-blue-500" /> {v.address}
                                   </p>
                                </div>
                             </div>

                             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                <div className={`p-6 rounded-[32px] border flex items-start gap-4 transition-all ${pendingMalfunction ? 'bg-red-50 border-red-100 animate-pulse' : 'bg-gray-50/50 border-gray-100 opacity-40'}`}>
                                   <div className={`p-3 rounded-2xl shadow-sm ${pendingMalfunction ? 'bg-white text-red-600' : 'bg-white text-gray-300'}`}>
                                      <Wrench size={18} />
                                   </div>
                                   <div className="flex-1 min-w-0">
                                      <p className={`text-[8px] font-black uppercase tracking-widest mb-1 ${pendingMalfunction ? 'text-red-500' : 'text-gray-400'}`}>Sistemas (Avarias)</p>
                                      {pendingMalfunction ? (
                                        <p className="text-[10px] font-black text-red-900 italic truncate" title={pendingMalfunction.malfunctions}>{pendingMalfunction.malfunctions}</p>
                                      ) : (
                                        <p className="text-[10px] font-bold text-gray-400 uppercase">Sem Avarias</p>
                                      )}
                                   </div>
                                </div>

                                <div className={`p-6 rounded-[32px] border flex items-start gap-4 transition-all ${pendingAlert ? 'bg-orange-50 border-orange-100' : 'bg-gray-50/50 border-gray-100 opacity-40'}`}>
                                   <div className={`p-3 rounded-2xl shadow-sm ${pendingAlert ? 'bg-white text-orange-500' : 'bg-white text-gray-300'}`}>
                                      <Truck size={18} />
                                   </div>
                                   <div className="flex-1 min-w-0">
                                      <p className={`text-[8px] font-black uppercase tracking-widest mb-1 ${pendingAlert ? 'text-orange-500' : 'text-gray-400'}`}>Logística</p>
                                      {pendingAlert ? (
                                        <p className="text-[10px] font-black text-orange-900 italic truncate" title={pendingAlert.internalAlerts}>{pendingAlert.internalAlerts}</p>
                                      ) : (
                                        <p className="text-[10px] font-bold text-gray-400 uppercase">Em Dia</p>
                                      )}
                                   </div>
                                </div>

                                <div className={`p-6 rounded-[32px] border flex items-start gap-4 transition-all ${!isPaymentUpToDate ? 'bg-red-50 border-red-100' : 'bg-green-50/50 border-green-100 opacity-60'}`}>
                                   <div className={`p-3 rounded-2xl shadow-sm ${!isPaymentUpToDate ? 'bg-white text-red-600' : 'bg-white text-green-600'}`}>
                                      <Wallet size={18} />
                                   </div>
                                   <div className="flex-1 min-w-0">
                                      <p className={`text-[8px] font-black uppercase tracking-widest mb-1 ${!isPaymentUpToDate ? 'text-red-500' : 'text-green-600'}`}>Finanças</p>
                                      <p className={`text-[10px] font-black uppercase ${!isPaymentUpToDate ? 'text-red-900' : 'text-green-900'}`}>
                                         {isPaymentUpToDate ? 'Mensalidade em Dia' : `Pendente: ${v.paymentStatus}`}
                                      </p>
                                   </div>
                                </div>
                             </div>
                          </div>

                          <div className="flex flex-row md:flex-col gap-3 w-full md:w-auto pt-4 md:pt-0">
                             <div className="flex gap-2">
                                <a 
                                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(v.address)}`} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="flex-1 flex items-center justify-center gap-2 bg-white border border-gray-100 py-4 px-4 rounded-2xl text-[9px] font-black uppercase text-gray-600 hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                                >
                                  <Navigation size={14} /> GPS
                                </a>
                                <button 
                                  onClick={() => onViewHistory?.(v.id)}
                                  className="flex-1 flex items-center justify-center gap-2 bg-white border border-gray-100 py-4 px-4 rounded-2xl text-[9px] font-black uppercase text-gray-600 hover:bg-orange-500 hover:text-white transition-all shadow-sm"
                                >
                                  <History size={14} /> Relatórios
                                </button>
                                <button onClick={() => setStatusModal({ poolId: v.pools[0].id, date: currentWeekDays[selectedDayIndex].toISOString().split('T')[0], name: v.name })} className="p-4 bg-gray-50 text-gray-400 hover:text-blue-600 rounded-2xl shadow-sm transition-all border border-gray-100"><Settings size={18} /></button>
                             </div>
                             <button 
                                onClick={() => onRecordService?.(v.pools[0].id)}
                                className="flex-1 flex items-center justify-center gap-3 bg-blue-900 text-white py-4 px-8 rounded-2xl text-[10px] font-black uppercase shadow-xl shadow-blue-900/20 hover:bg-orange-500 transition-all"
                             >
                                <ClipboardList size={18} /> Iniciar Serviço
                             </button>
                          </div>
                       </div>
                     );
                   })}
                </div>
              )}
           </div>
        </div>
      ) : (
        <div className="bg-white rounded-[48px] shadow-xl border border-gray-100 overflow-hidden animate-in fade-in duration-500">
           <div className="overflow-x-auto">
             <table className="w-full">
                <thead>
                   <tr className="bg-gray-50/50">
                      <th className="px-10 py-6 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Data / Dia</th>
                      <th className="px-10 py-6 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Cliente</th>
                      <th className="px-10 py-6 text-center text-[10px] font-black text-gray-400 uppercase tracking-widest">Visita</th>
                      <th className="px-10 py-6 text-center text-[10px] font-black text-gray-400 uppercase tracking-widest">Pagamento</th>
                      <th className="px-10 py-6 text-right text-[10px] font-black text-gray-400 uppercase tracking-widest">Ações Operacionais</th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                   {currentWeekDays.flatMap((date, dIdx) => {
                     const visits = customers.filter(c => isScheduledOnDate(c, date) && c.name.toLowerCase().includes(searchTerm.toLowerCase()));
                     return visits.map((v, vIdx) => {
                        const status = getVisitStatus(v.pools[0].id, date);
                        const config = getStatusConfig(status);
                        const isPaymentOk = v.paymentStatus === 'pago';

                        return (
                          <tr key={`${dIdx}-${vIdx}`} className="hover:bg-blue-50/50 transition-all group">
                             <td className="px-10 py-6">
                                <p className="text-[11px] font-black text-blue-900 italic uppercase leading-none mb-1">{date.toLocaleDateString('pt-PT', { day: '2-digit', month: 'short' })}</p>
                                <p className="text-[9px] font-bold text-gray-400 uppercase">{daysOfWeek[date.getDay() || 7 - 1].label}</p>
                             </td>
                             <td className="px-10 py-6">
                                <p className="text-sm font-black text-gray-900 uppercase italic mb-1">{v.name}</p>
                                <p className="text-[9px] font-bold text-gray-400 uppercase flex items-center gap-1"><MapPin size={10}/> {v.address.substring(0, 30)}...</p>
                             </td>
                             <td className="px-10 py-6 text-center">
                                <span className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${config.border} ${config.bg.replace('bg-', 'text-')} bg-white shadow-sm`}>
                                   {config.label}
                                </span>
                             </td>
                             <td className="px-10 py-6 text-center">
                                <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${isPaymentOk ? 'border-green-100 text-green-600 bg-green-50' : 'border-red-100 text-red-600 bg-red-50'} shadow-sm`}>
                                   {isPaymentOk ? <CheckCircle size={10} /> : <AlertTriangle size={10} />}
                                   {isPaymentOk ? 'Liquidado' : v.paymentStatus}
                                </div>
                             </td>
                             <td className="px-10 py-6 text-right">
                                <div className="flex justify-end gap-2">
                                   <button 
                                      onClick={() => onRecordService?.(v.pools[0].id)} 
                                      className="p-3 bg-blue-900 text-white rounded-xl shadow-lg hover:bg-orange-500 transition-all"
                                      title="Iniciar Registro de Visita"
                                   >
                                      <ClipboardList size={16} />
                                   </button>
                                   <button 
                                      onClick={() => onViewHistory?.(v.id)} 
                                      className="p-3 bg-white border border-gray-100 text-gray-400 hover:text-orange-500 hover:border-orange-200 rounded-xl transition-all shadow-sm"
                                      title="Ver Histórico de Relatórios"
                                   >
                                      <History size={16} />
                                   </button>
                                   <button 
                                      onClick={() => setStatusModal({ poolId: v.pools[0].id, date: date.toISOString().split('T')[0], name: v.name })} 
                                      className="p-3 bg-white border border-gray-100 text-gray-300 hover:text-blue-600 hover:border-blue-200 rounded-xl transition-all shadow-sm"
                                      title="Configurar Status da Visita"
                                   >
                                      <Settings size={16} />
                                   </button>
                                </div>
                             </td>
                          </tr>
                        );
                     });
                   })}
                </tbody>
             </table>
           </div>
        </div>
      )}

      {/* Modal de Status Reaproveitado */}
      {statusModal && (
        <div className="fixed inset-0 z-[120] bg-blue-950/80 backdrop-blur-xl flex items-center justify-center p-6 animate-in fade-in duration-500">
           <div className="bg-white w-full max-w-lg rounded-[64px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-500 relative">
              <header className="p-12 bg-gray-50/50 border-b flex justify-between items-start">
                 <div>
                    <h3 className="text-3xl font-black text-blue-900 uppercase italic tracking-tighter leading-none mb-3">Painel de Ações</h3>
                    <p className="text-[10px] font-black text-orange-500 uppercase tracking-widest">{statusModal.name}</p>
                 </div>
                 <button onClick={() => setStatusModal(null)} className="p-4 bg-white text-gray-300 hover:text-red-500 rounded-3xl border border-gray-100 transition-all shadow-sm active:scale-90"><X size={28}/></button>
              </header>

              <div className="p-12 space-y-6">
                 <button 
                  onClick={() => { onRecordService?.(statusModal.poolId); setStatusModal(null); }}
                  className="w-full flex items-center justify-between p-8 bg-blue-600 text-white rounded-[40px] font-black text-lg uppercase italic shadow-2xl shadow-blue-600/30 hover:bg-blue-700 hover:scale-[1.02] transition-all group"
                 >
                    <div className="flex items-center gap-5">
                      <div className="bg-white/20 p-3 rounded-2xl group-hover:rotate-12 transition-transform"><CheckCircle size={28} /></div>
                      Executar Serviço
                    </div>
                    <ArrowRight size={24} className="opacity-50" />
                 </button>
                 
                 <div className="grid grid-cols-2 gap-4">
                    <button 
                      onClick={() => { onUpdateVisitStatus({ poolId: statusModal.poolId, date: statusModal.date, status: 'adiado' }); setStatusModal(null); }}
                      className="flex flex-col items-center gap-4 p-8 bg-orange-50 text-orange-600 border-2 border-orange-100 rounded-[40px] hover:bg-orange-100 hover:border-orange-200 transition-all group"
                    >
                       <div className="bg-white p-4 rounded-2xl shadow-sm group-hover:-rotate-12 transition-transform"><Clock size={28} /></div>
                       <span className="text-[10px] font-black uppercase tracking-[0.2em]">Adiar</span>
                    </button>
                    <button 
                      onClick={() => { onUpdateVisitStatus({ poolId: statusModal.poolId, date: statusModal.date, status: 'cancelado' }); setStatusModal(null); }}
                      className="flex flex-col items-center gap-4 p-8 bg-red-50 text-red-600 border-2 border-red-100 rounded-[40px] hover:bg-red-100 hover:border-red-200 transition-all group"
                    >
                       <div className="bg-white p-4 rounded-2xl shadow-sm group-hover:rotate-12 transition-transform"><Ban size={28} /></div>
                       <span className="text-[10px] font-black uppercase tracking-[0.2em]">Cancelar</span>
                    </button>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};
