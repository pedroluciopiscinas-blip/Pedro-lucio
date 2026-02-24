
import React, { useState } from 'react';
import { Customer, PaymentStatus, Measurement } from '../types';
import { 
  DollarSign, 
  Wallet, 
  AlertCircle, 
  CheckCircle2, 
  MessageCircle, 
  Search,
  ArrowUpRight,
  TrendingUp,
  Clock,
  Filter,
  Users,
  X,
  FileText,
  ChevronRight,
  Calendar,
  Download,
  Printer,
  BarChart3
} from 'lucide-react';

interface Props {
  customers: Customer[];
  setCustomers: React.Dispatch<React.SetStateAction<Customer[]>>;
  measurements: Measurement[];
}

const MONTHS = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

type BreakdownView = 'expected' | 'received' | 'overdue' | null;

const formatCurrency = (val: number, decimals: number = 2) => {
  return new Intl.NumberFormat('en-US', { 
    minimumFractionDigits: decimals, 
    maximumFractionDigits: decimals 
  }).format(val) + '€';
};

export const FinanceManager: React.FC<Props> = ({ customers, setCustomers, measurements }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState<PaymentStatus | 'todos'>('todos');
  const [breakdownView, setBreakdownView] = useState<BreakdownView>(null);
  const [showMonthlyReport, setShowMonthlyReport] = useState(false);
  const [reportMonth, setReportMonth] = useState(MONTHS[new Date().getMonth()]);
  const [reportYear, setReportYear] = useState(new Date().getFullYear().toString());

  const financialStats = customers.reduce((acc, c) => {
    acc.totalExpected += (c.monthlyFee || 0);
    if (c.paymentStatus === 'pago') acc.totalCollected += (c.monthlyFee || 0);
    if (c.paymentStatus === 'atrasado') acc.totalOverdue += (c.monthlyFee || 0);
    return acc;
  }, { totalExpected: 0, totalCollected: 0, totalOverdue: 0 });

  const updateStatus = (id: string, status: PaymentStatus) => {
    setCustomers(prev => prev.map(c => c.id === id ? { ...c, paymentStatus: status } : c));
  };

  const filteredCustomers = customers.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filter === 'todos' || c.paymentStatus === filter;
    return matchesSearch && matchesFilter;
  });

  const sendReminder = (c: Customer) => {
    const text = `Olá ${c.name}, espero que esteja bem! Notamos que a mensalidade de manutenção da sua piscina (Valor: ${formatCurrency(c.monthlyFee)}) ainda não consta como liquidada. Podemos ajudar com alguma coisa?`;
    const url = `https://wa.me/${c.phone.replace(/\s+/g, '')}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  const breakdownCustomers = customers.filter(c => {
    if (breakdownView === 'received') return c.paymentStatus === 'pago';
    if (breakdownView === 'overdue') return c.paymentStatus === 'atrasado';
    return true; 
  }).sort((a, b) => (b.monthlyFee || 0) - (a.monthlyFee || 0));

  const getBreakdownTitle = () => {
    if (breakdownView === 'received') return { main: 'Detalhamento de', sub: 'Recebimentos', accent: 'text-green-600', bg: 'bg-green-600' };
    if (breakdownView === 'overdue') return { main: 'Detalhamento de', sub: 'Atrasos', accent: 'text-orange-500', bg: 'bg-orange-500' };
    return { main: 'Detalhamento de', sub: 'Contratos', accent: 'text-blue-900', bg: 'bg-blue-900' };
  };

  const bData = getBreakdownTitle();

  return (
    <div className="space-y-10 animate-in fade-in duration-700 pb-24">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-4xl font-black text-gray-900 tracking-tight uppercase italic">Gestão <span className="text-orange-500 underline decoration-blue-900">Financeira</span></h2>
          <p className="text-gray-500 font-medium mt-2 italic">Controlo rigoroso de fluxos de caixa e mensalidades.</p>
        </div>
        <button 
          onClick={() => setShowMonthlyReport(true)}
          className="flex items-center gap-3 bg-blue-900 text-white px-8 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl shadow-blue-900/20 hover:bg-blue-800 transition-all"
        >
          <BarChart3 size={20} /> Relatório Mensal
        </button>
      </header>

      {showMonthlyReport && (
        <div className="fixed inset-0 z-[150] bg-blue-950/90 backdrop-blur-xl flex items-center justify-center p-4 md:p-10 animate-in fade-in duration-500">
          <div className="bg-white w-full max-w-6xl max-h-[90vh] rounded-[56px] shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95">
            <header className="p-10 bg-gray-50 border-b flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div className="flex items-center gap-4">
                <div className="bg-blue-600 p-4 rounded-2xl text-white shadow-lg"><BarChart3 size={28} /></div>
                <div>
                  <h3 className="text-3xl font-black text-blue-900 uppercase italic leading-none">Relatório Detalhado</h3>
                  <div className="flex items-center gap-2 mt-2">
                    <select 
                      value={reportMonth} 
                      onChange={(e) => setReportMonth(e.target.value)}
                      className="bg-white border border-gray-200 rounded-lg px-3 py-1 text-xs font-black uppercase text-blue-600 outline-none focus:border-blue-500"
                    >
                      {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
                    </select>
                    <select 
                      value={reportYear} 
                      onChange={(e) => setReportYear(e.target.value)}
                      className="bg-white border border-gray-200 rounded-lg px-3 py-1 text-xs font-black uppercase text-blue-600 outline-none focus:border-blue-500"
                    >
                      {['2024', '2025', '2026'].map(y => <option key={y} value={y}>{y}</option>)}
                    </select>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button onClick={() => window.print()} className="p-4 bg-white text-gray-400 hover:text-blue-600 rounded-2xl border transition-all shadow-sm flex items-center gap-2 text-[10px] font-black uppercase tracking-widest">
                  <Printer size={18} /> Imprimir
                </button>
                <button onClick={() => setShowMonthlyReport(false)} className="p-4 bg-white text-gray-300 hover:text-red-500 rounded-2xl border transition-all shadow-sm"><X size={28} /></button>
              </div>
            </header>

            <div className="flex-1 overflow-y-auto p-10 custom-scrollbar bg-white">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b-2 border-gray-100">
                      <th className="py-4 px-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Cliente</th>
                      <th className="py-4 px-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Frequência</th>
                      <th className="py-4 px-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Valor Mensal</th>
                      <th className="py-4 px-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Estado {reportMonth}</th>
                      <th className="py-4 px-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Data Pagamento</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customers.map(c => {
                      const paymentInMonth = measurements.find(m => {
                        const mDate = new Date(m.date);
                        return m.poolId && 
                          c.pools.some(p => p.id === m.poolId) && 
                          m.paymentInfo?.referenceMonth === reportMonth &&
                          mDate.getFullYear().toString() === reportYear &&
                          m.paymentInfo?.amount > 0;
                      });

                      return (
                        <tr key={c.id} className="border-b border-gray-50 hover:bg-blue-50/30 transition-colors group">
                          <td className="py-6 px-4">
                            <p className="font-black text-blue-900 uppercase italic">{c.name}</p>
                            <p className="text-[9px] font-bold text-gray-400 uppercase">{c.address}</p>
                          </td>
                          <td className="py-6 px-4">
                            <span className="text-[10px] font-black text-blue-500 uppercase bg-blue-50 px-3 py-1 rounded-full">{c.maintenanceFrequency}</span>
                          </td>
                          <td className="py-6 px-4">
                            <p className="font-black text-gray-900 italic">{formatCurrency(c.monthlyFee || 0)}</p>
                          </td>
                          <td className="py-6 px-4">
                            {paymentInMonth ? (
                              <div className="flex items-center gap-2 text-green-600">
                                <CheckCircle2 size={16} />
                                <span className="text-[10px] font-black uppercase tracking-widest">Liquidado</span>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2 text-orange-500">
                                <Clock size={16} />
                                <span className="text-[10px] font-black uppercase tracking-widest">Pendente</span>
                              </div>
                            )}
                          </td>
                          <td className="py-6 px-4">
                            <p className="text-[10px] font-bold text-gray-400 uppercase">
                              {paymentInMonth ? new Date(paymentInMonth.date).toLocaleDateString('pt-PT') : '---'}
                            </p>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <footer className="p-10 bg-blue-900 text-white flex flex-col md:flex-row justify-between items-center gap-8">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8 w-full">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Total Contratos</p>
                  <p className="text-2xl font-black italic">{customers.length}</p>
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Valor Total</p>
                  <p className="text-2xl font-black italic">{formatCurrency(customers.reduce((sum, c) => sum + (c.monthlyFee || 0), 0))}</p>
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Recebido ({reportMonth})</p>
                  <p className="text-2xl font-black italic text-green-400">
                    {formatCurrency(customers.reduce((sum, c) => {
                      const paid = measurements.some(m => {
                        const mDate = new Date(m.date);
                        return c.pools.some(p => p.id === m.poolId) && 
                          m.paymentInfo?.referenceMonth === reportMonth &&
                          mDate.getFullYear().toString() === reportYear &&
                          m.paymentInfo?.amount > 0;
                      });
                      return sum + (paid ? (c.monthlyFee || 0) : 0);
                    }, 0))}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Em Falta</p>
                  <p className="text-2xl font-black italic text-orange-400">
                    {formatCurrency(customers.reduce((sum, c) => {
                      const paid = measurements.some(m => {
                        const mDate = new Date(m.date);
                        return c.pools.some(p => p.id === m.poolId) && 
                          m.paymentInfo?.referenceMonth === reportMonth &&
                          mDate.getFullYear().toString() === reportYear &&
                          m.paymentInfo?.amount > 0;
                      });
                      return sum + (!paid ? (c.monthlyFee || 0) : 0);
                    }, 0))}
                  </p>
                </div>
              </div>
            </footer>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <FinanceCard 
            label="Volume Esperado" 
            value={financialStats.totalExpected} 
            icon={<Wallet />} 
            color="bg-blue-600" 
            onClick={() => setBreakdownView('expected')}
            isClickable
        />
        <FinanceCard 
            label="Volume Recebido" 
            value={financialStats.totalCollected} 
            icon={<CheckCircle2 />} 
            color="bg-green-600" 
            progress={(financialStats.totalCollected / (financialStats.totalExpected || 1)) * 100}
            onClick={() => setBreakdownView('received')}
            isClickable
        />
        <FinanceCard 
            label="Volume em Atraso" 
            value={financialStats.totalOverdue} 
            icon={<AlertCircle />} 
            color="bg-orange-500" 
            isOverdue
            onClick={() => setBreakdownView('overdue')}
            isClickable
        />
      </div>

      {breakdownView && (
        <div className="fixed inset-0 z-[100] bg-blue-900/60 backdrop-blur-md flex items-center justify-center p-4 md:p-10 animate-in fade-in duration-300">
           <div className="bg-white w-full max-w-4xl max-h-[90vh] rounded-[56px] shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-500">
              <header className="p-10 bg-gray-50 border-b flex justify-between items-center">
                 <div>
                    <h3 className="text-3xl font-black text-blue-900 uppercase italic tracking-tighter">{bData.main} <span className={bData.accent}>{bData.sub}</span></h3>
                    <p className="text-xs font-bold text-gray-400 mt-1 uppercase">Visualização analítica dos ativos vinculados a esta métrica.</p>
                 </div>
                 <button onClick={() => setBreakdownView(null)} className="p-4 bg-white text-gray-300 hover:text-red-500 rounded-2xl border transition-all shadow-sm"><X size={28} /></button>
              </header>

              <div className="flex-1 overflow-y-auto p-10 space-y-4 custom-scrollbar bg-white">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {breakdownCustomers.map(c => (
                       <div key={c.id} className="flex items-center justify-between p-6 rounded-[32px] border border-gray-50 bg-gray-50/50 hover:bg-blue-50 transition-all group">
                          <div className="flex items-center gap-4">
                             <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white ${c.paymentStatus === 'pago' ? 'bg-green-500' : c.paymentStatus === 'atrasado' ? 'bg-orange-500' : 'bg-blue-400'}`}>
                                {c.paymentStatus === 'pago' ? <CheckCircle2 size={18} /> : c.paymentStatus === 'atrasado' ? <AlertCircle size={18} /> : <Clock size={18} />}
                             </div>
                             <div>
                                <p className="text-sm font-black text-blue-900 uppercase truncate max-w-[150px]">{c.name}</p>
                                <p className="text-[9px] font-black text-gray-400 uppercase">Dia {c.billingDay} • {c.maintenanceFrequency}</p>
                             </div>
                          </div>
                          <div className="text-right">
                             <p className="text-lg font-black text-blue-800 italic">{formatCurrency(c.monthlyFee || 0)}</p>
                             <p className={`text-[8px] font-black uppercase tracking-widest ${c.paymentStatus === 'pago' ? 'text-green-600' : c.paymentStatus === 'atrasado' ? 'text-orange-600' : 'text-gray-400'}`}>{c.paymentStatus}</p>
                          </div>
                       </div>
                    ))}
                 </div>
              </div>

              <footer className={`p-10 ${bData.bg} text-white flex justify-between items-center transition-colors duration-500`}>
                 <div className="flex items-center gap-4">
                    <div className="bg-white/10 p-4 rounded-2xl"><FileText size={24} /></div>
                    <div>
                       <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Volume de Registos</p>
                       <p className="text-2xl font-black italic">{breakdownCustomers.length} Entidades</p>
                    </div>
                 </div>
                 <div className="text-right">
                    <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Total Acumulado</p>
                    <p className="text-4xl font-black italic">{formatCurrency(breakdownCustomers.reduce((sum, c) => sum + (c.monthlyFee || 0), 0))}</p>
                 </div>
              </footer>
           </div>
        </div>
      )}

      <div className="bg-white rounded-[56px] shadow-xl border border-gray-100 p-8 md:p-12 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50/50 rounded-full translate-x-1/2 -translate-y-1/2" />
        
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-10 relative z-10">
           <div className="relative w-full lg:w-96">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input 
                type="text" 
                placeholder="Procurar cliente..."
                className="w-full pl-12 pr-4 py-4 rounded-2xl bg-gray-50 border border-transparent focus:border-blue-500 outline-none font-bold text-sm transition-all shadow-inner"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
           </div>

           <div className="flex gap-2 overflow-x-auto w-full lg:w-auto pb-2 custom-scrollbar">
              {(['todos', 'pago', 'pendente', 'atrasado'] as const).map(f => (
                <button 
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all whitespace-nowrap ${
                    filter === f ? 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-600/20' : 'bg-white text-gray-400 border-gray-100 hover:border-blue-200'
                  }`}
                >
                  {f === 'todos' ? <Users size={14} className="inline mr-2" /> : null}
                  {f}
                </button>
              ))}
           </div>
        </div>

        <div className="space-y-4 relative z-10">
            {filteredCustomers.length === 0 ? (
                <div className="py-24 text-center opacity-20">
                    <TrendingUp size={80} className="mx-auto mb-4" />
                    <p className="text-xl font-black uppercase italic">Nenhum registo financeiro encontrado</p>
                </div>
            ) : (
                filteredCustomers.map(c => (
                    <div key={c.id} className="flex flex-col md:flex-row md:items-center justify-between p-6 rounded-[32px] border border-gray-50 bg-gray-50/30 hover:bg-blue-50/50 hover:border-blue-200 transition-all group">
                        <div className="flex items-center gap-6 mb-4 md:mb-0">
                            <div className={`p-4 rounded-2xl shadow-sm text-white ${
                                c.paymentStatus === 'pago' ? 'bg-green-600' :
                                c.paymentStatus === 'atrasado' ? 'bg-orange-500' :
                                'bg-gray-400'
                            }`}>
                                <DollarSign size={20} />
                            </div>
                            <div>
                                <h4 className="text-lg font-black text-blue-900 uppercase tracking-tighter">{c.name}</h4>
                                <div className="flex items-center gap-3 mt-1">
                                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-1">
                                        <Clock size={12} /> Dia {c.billingDay}
                                    </span>
                                    <span className="text-[10px] font-black text-blue-500 uppercase">{c.maintenanceFrequency}</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-6">
                            <div className="text-right">
                                <p className="text-2xl font-black text-gray-900 italic">
                                    {formatCurrency(c.monthlyFee || 0)}
                                </p>
                                <p className={`text-[9px] font-black uppercase tracking-widest ${
                                    c.paymentStatus === 'pago' ? 'text-green-600' :
                                    c.paymentStatus === 'atrasado' ? 'text-orange-600' : 'text-gray-400'
                                }`}>{c.paymentStatus}</p>
                            </div>

                            <div className="flex gap-2">
                                <button 
                                    onClick={() => updateStatus(c.id, 'pago')}
                                    className={`p-3 rounded-xl transition-all ${c.paymentStatus === 'pago' ? 'bg-green-600 text-white' : 'bg-white text-green-600 border border-green-100 hover:bg-green-50'}`}
                                    title="Marcar como Pago"
                                >
                                    <CheckCircle2 size={18} />
                                </button>
                                <button 
                                    onClick={() => updateStatus(c.id, 'atrasado')}
                                    className={`p-3 rounded-xl transition-all ${c.paymentStatus === 'atrasado' ? 'bg-orange-600 text-white' : 'bg-white text-orange-600 border border-orange-100 hover:bg-orange-50'}`}
                                    title="Marcar Atraso"
                                >
                                    <AlertCircle size={18} />
                                </button>
                                {c.paymentStatus === 'atrasado' && (
                                    <button 
                                        onClick={() => sendReminder(c)}
                                        className="bg-orange-500 text-white p-3 rounded-xl shadow-lg shadow-orange-500/20 hover:scale-110 transition-transform"
                                        title="Enviar Lembrete WhatsApp"
                                    >
                                        <MessageCircle size={18} />
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                ))
            )}
        </div>
      </div>
    </div>
  );
};

const FinanceCard: React.FC<{ label: string, value: number, icon: React.ReactNode, color: string, progress?: number, isOverdue?: boolean, onClick?: () => void, isClickable?: boolean }> = ({ label, value, icon, color, progress, isOverdue, onClick, isClickable }) => (
    <div 
        onClick={onClick}
        className={`p-8 rounded-[48px] shadow-xl relative overflow-hidden flex flex-col justify-between group h-56 transition-all hover:-translate-y-1 ${isOverdue ? 'bg-orange-500 text-white hover:bg-orange-600' : 'bg-white border border-blue-50 hover:border-blue-200'} ${isClickable ? 'cursor-pointer active:scale-95' : ''}`}
    >
        <div className="flex justify-between items-center relative z-10">
            <div className={`p-4 rounded-2xl shadow-lg ${isOverdue ? 'bg-white/20 backdrop-blur-md border border-white/30 text-white' : `${color} text-white`}`}>
                {icon}
            </div>
            <div className="flex items-center gap-2">
                <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full ${isOverdue ? 'bg-black/10 text-white' : 'bg-blue-50 text-blue-600'}`}>{label}</span>
                {isClickable && <ChevronRight size={14} className={isOverdue ? 'text-white/40' : 'text-blue-300'} />}
            </div>
        </div>
        
        <div className="relative z-10">
            <p className={`text-5xl font-black italic tracking-tighter ${isOverdue ? 'text-white' : 'text-blue-900'}`}>
                {formatCurrency(value)}
            </p>
            {progress !== undefined && (
                <div className="mt-4 flex items-center gap-3">
                    <div className="h-1.5 flex-1 bg-gray-100 rounded-full overflow-hidden">
                        <div className={`h-full bg-green-500 transition-all duration-1000`} style={{ width: `${progress}%` }} />
                    </div>
                    <span className={`text-[10px] font-black ${isOverdue ? 'text-white/60' : 'text-gray-400'}`}>{Math.round(progress)}%</span>
                </div>
            )}
            {isOverdue ? (
                <p className="mt-4 text-[10px] font-black text-white/80 uppercase flex items-center gap-1">
                    <ArrowUpRight size={14} /> Requer Atenção Imediata
                </p>
            ) : isClickable ? (
                <p className={`mt-4 text-[10px] font-black uppercase flex items-center gap-1 transition-colors ${label === 'Volume Recebido' ? 'text-green-500' : 'text-blue-300 group-hover:text-blue-500'}`}>
                    <TrendingUp size={14} /> Clique para ver detalhe
                </p>
            ) : null}
        </div>
        
        <TrendingUp size={100} className={`absolute -right-6 -bottom-6 opacity-5 transition-transform group-hover:scale-110 ${isOverdue ? 'text-white' : 'text-blue-900'}`} />
    </div>
);
