
import React, { useState, useRef } from 'react';
import { Customer, Budget, BudgetItem, BudgetItemCategory, Pool, MaintenanceFrequency, PaymentStatus, AppSettings } from '../types';
import { jsPDF } from 'jspdf';
import { useEffect } from 'react';
import html2canvas from 'html2canvas';
import { 
  Plus, 
  FileText, 
  Trash2, 
  X, 
  Hammer, 
  Save, 
  Printer,
  ArrowLeft,
  Eye,
  Package,
  Building,
  Info,
  Waves,
  FlaskConical,
  Zap,
  User,
  UserPlus,
  Sparkles,
  MessageCircle,
  Download,
  Loader2,
  Share2,
  CalendarDays,
  DollarSign,
  Clock,
  Calendar,
  Mail,
  Hash,
  Phone,
  CreditCard,
  Briefcase,
  MapPin
} from 'lucide-react';

import { DEFAULT_CUSTOMIZATION } from '../constants';

const formatCurrency = (val: number, decimals: number = 2) => {
  return new Intl.NumberFormat('en-US', { 
    minimumFractionDigits: decimals, 
    maximumFractionDigits: decimals 
  }).format(val) + '€';
};

export const BudgetManager: React.FC<any> = ({ customers, budgets, setBudgets }) => {
  const [view, setView] = useState<'list' | 'editor' | 'preview'>('list');
  const [selectedBudget, setSelectedBudget] = useState<Budget | null>(null);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('pool_app_settings');
    if (saved) setSettings(JSON.parse(saved));
  }, []);

  const customization = settings?.budgetCustomization || DEFAULT_CUSTOMIZATION;
  
  const [newBudget, setNewBudget] = useState<Partial<Budget>>({
    customerId: '', items: [], status: 'pendente', notes: '', vatRegime: 'isento',
    paymentMethod: 'Transferência Bancária', validityDays: 15
  });

  const handleSaveBudget = () => {
    if (!newBudget.customerId || !newBudget.items?.length) return;
    const budget: Budget = {
      id: Date.now().toString(),
      customerId: newBudget.customerId!,
      date: new Date().toISOString(),
      items: newBudget.items!,
      total: newBudget.items.reduce((acc, i) => acc + (i.price * i.quantity), 0),
      vatRegime: newBudget.vatRegime as any,
      paymentMethod: newBudget.paymentMethod || 'Transferência Bancária',
      validityDays: newBudget.validityDays || 15,
      status: 'pendente',
      notes: newBudget.notes || ''
    };
    setBudgets([budget, ...budgets]);
    setView('list');
  };

  const handleEmitPDF = async () => {
    if (!printRef.current) return;
    setIsGeneratingPDF(true);
    try {
      const canvas = await html2canvas(printRef.current, { scale: 2, useCORS: true, backgroundColor: '#ffffff' });
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgData = canvas.toDataURL('image/png');
      pdf.addImage(imgData, 'PNG', 0, 0, pdf.internal.pageSize.getWidth(), (canvas.height * pdf.internal.pageSize.getWidth()) / canvas.width);
      pdf.save(`Orcamento_${selectedBudget?.id.substring(0, 8)}.pdf`);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  if (view === 'editor') {
    return (
      <div className="max-w-4xl mx-auto space-y-8 pb-20 animate-in slide-in-from-bottom-10 duration-500">
        <div className="flex items-center justify-between">
           <button onClick={() => setView('list')} className="flex items-center gap-2 text-gray-500 font-black uppercase text-[10px] tracking-widest hover:text-blue-600 transition-all">
             <ArrowLeft size={16} /> Voltar
           </button>
           <h2 className="text-2xl font-black text-blue-900 uppercase italic">Nova Proposta</h2>
        </div>

        <div className="bg-white rounded-[48px] p-10 border border-gray-100 shadow-xl space-y-10">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3">
                 <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-4">Cliente</label>
                 <select 
                   className="w-full p-6 rounded-[24px] bg-gray-50 border-2 border-transparent focus:border-blue-400 outline-none font-bold text-gray-700 appearance-none"
                   value={newBudget.customerId}
                   onChange={e => setNewBudget({...newBudget, customerId: e.target.value})}
                 >
                    <option value="">Selecionar Cliente...</option>
                    {customers.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
                 </select>
              </div>
              <div className="space-y-3">
                 <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-4">Regime IVA</label>
                 <select 
                   className="w-full p-6 rounded-[24px] bg-gray-50 border-2 border-transparent focus:border-blue-400 outline-none font-bold text-gray-700 appearance-none"
                   value={newBudget.vatRegime}
                   onChange={e => setNewBudget({...newBudget, vatRegime: e.target.value as any})}
                 >
                    <option value="isento">Isento</option>
                    <option value="23">23%</option>
                    <option value="13">13%</option>
                    <option value="6">6%</option>
                 </select>
              </div>
           </div>

           <div className="space-y-6">
              <div className="flex justify-between items-center">
                 <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest">Itens da Proposta</h3>
                 <button 
                   onClick={() => setNewBudget({...newBudget, items: [...(newBudget.items || []), { id: Date.now().toString(), description: '', quantity: 1, price: 0, unit: 'un', category: 'serviço' }]})}
                   className="bg-blue-50 text-blue-600 p-3 rounded-xl hover:bg-blue-600 hover:text-white transition-all"
                 >
                   <Plus size={20} />
                 </button>
              </div>

              <div className="space-y-4">
                 {newBudget.items?.map((item, idx) => (
                   <div key={item.id} className="grid grid-cols-12 gap-4 items-end bg-gray-50 p-6 rounded-[32px] border border-gray-100">
                      <div className="col-span-12 md:col-span-5 space-y-2">
                         <label className="text-[8px] font-black text-gray-400 uppercase tracking-widest">Descrição</label>
                         <input 
                           className="w-full bg-white p-4 rounded-xl border border-gray-100 outline-none focus:border-blue-400 font-bold text-xs"
                           value={item.description}
                           onChange={e => {
                             const newItems = [...newBudget.items!];
                             newItems[idx].description = e.target.value;
                             setNewBudget({...newBudget, items: newItems});
                           }}
                         />
                      </div>
                      <div className="col-span-4 md:col-span-2 space-y-2">
                         <label className="text-[8px] font-black text-gray-400 uppercase tracking-widest">Qtd</label>
                         <input 
                           type="number"
                           className="w-full bg-white p-4 rounded-xl border border-gray-100 outline-none focus:border-blue-400 font-bold text-xs"
                           value={item.quantity}
                           onChange={e => {
                             const newItems = [...newBudget.items!];
                             newItems[idx].quantity = parseFloat(e.target.value) || 0;
                             setNewBudget({...newBudget, items: newItems});
                           }}
                         />
                      </div>
                      <div className="col-span-4 md:col-span-3 space-y-2">
                         <label className="text-[8px] font-black text-gray-400 uppercase tracking-widest">Preço (€)</label>
                         <input 
                           type="number"
                           className="w-full bg-white p-4 rounded-xl border border-gray-100 outline-none focus:border-blue-400 font-bold text-xs"
                           value={item.price}
                           onChange={e => {
                             const newItems = [...newBudget.items!];
                             newItems[idx].price = parseFloat(e.target.value) || 0;
                             setNewBudget({...newBudget, items: newItems});
                           }}
                         />
                      </div>
                      <div className="col-span-4 md:col-span-2 flex justify-end">
                         <button 
                           onClick={() => {
                             const newItems = newBudget.items!.filter((_, i) => i !== idx);
                             setNewBudget({...newBudget, items: newItems});
                           }}
                           className="p-4 text-red-400 hover:text-red-600 transition-colors"
                         >
                           <Trash2 size={20} />
                         </button>
                      </div>
                   </div>
                 ))}
              </div>
           </div>

           <div className="space-y-3">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-4">Notas</label>
              <textarea 
                className="w-full p-6 rounded-[24px] bg-gray-50 border-2 border-transparent focus:border-blue-400 outline-none font-bold text-gray-700 min-h-[120px]"
                placeholder="Condições de pagamento, validade, etc..."
                value={newBudget.notes}
                onChange={e => setNewBudget({...newBudget, notes: e.target.value})}
              />
           </div>

           <div className="flex justify-end gap-4 pt-6">
              <button 
                onClick={() => setView('list')}
                className="px-10 py-5 rounded-[24px] font-black uppercase text-[11px] text-gray-400 hover:bg-gray-50 transition-all"
              >
                Cancelar
              </button>
              <button 
                onClick={handleSaveBudget}
                disabled={!newBudget.customerId || !newBudget.items?.length}
                className="bg-blue-900 text-white px-12 py-5 rounded-[24px] font-black uppercase text-[11px] shadow-2xl shadow-blue-900/20 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-800 transition-all flex items-center gap-2"
              >
                <Save size={18} /> Guardar Proposta
              </button>
           </div>
        </div>
      </div>
    );
  }

  if (view === 'preview' && selectedBudget) {
    const customer = customers.find((c: any) => c.id === selectedBudget.customerId);
    const isModern = customization.layout === 'modern';
    const isMinimal = customization.layout === 'minimal';
    const isStandard = customization.layout === 'standard' || !customization.layout;

    return (
      <div className="max-w-5xl mx-auto space-y-8 pb-20 animate-in fade-in duration-500">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 no-print">
          <button onClick={() => setView('list')} className="flex items-center gap-2 text-gray-500 font-black uppercase text-[10px] tracking-widest transition-all hover:text-blue-600"><ArrowLeft size={16} /> Voltar</button>
          <button onClick={handleEmitPDF} disabled={isGeneratingPDF} className="bg-blue-600 text-white px-8 py-4 rounded-[20px] font-black text-[10px] uppercase flex items-center gap-2 shadow-xl shadow-blue-600/20 hover:bg-blue-700 transition-all">
            {isGeneratingPDF ? <Loader2 size={18} className="animate-spin" /> : <Printer size={18} />} Gerar PDF
          </button>
        </div>

        <div 
          ref={printRef} 
          className={`bg-white shadow-2xl mx-auto w-full max-w-[800px] border border-gray-100 flex flex-col pdf-export-container ${isModern ? 'rounded-[48px] p-20' : isMinimal ? 'rounded-none p-12' : 'rounded-sm p-16'} min-h-[1123px]`}
          style={{ 
            fontFamily: isStandard ? 'serif' : 'sans-serif',
            borderColor: isMinimal ? '#e5e7eb' : 'transparent'
          }}
        >
          {/* Header */}
          <div 
            className={`flex justify-between items-start mb-12 ${isMinimal ? 'border-b pb-8' : 'border-b-2 pb-10'}`}
            style={{ borderColor: isMinimal ? '#f3f4f6' : customization.primaryColor }}
          >
            <div className="flex items-center gap-6">
              {customization.logo ? (
                <img src={customization.logo} alt="Logo" className={`${isModern ? 'w-28 h-28' : 'w-24 h-24'} object-contain`} />
              ) : (
                <div className="bg-blue-600 p-4 rounded-2xl text-white shadow-lg" style={{ backgroundColor: customization.primaryColor }}><Waves size={32} /></div>
              )}
              <div>
                <h1 className={`${isModern ? 'text-4xl' : 'text-3xl'} font-black uppercase italic leading-none`} style={{ color: customization.primaryColor }}>{customization.companyName}</h1>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-2">NIF: {customization.companyNif}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Orçamento Nº</p>
              <p className={`${isModern ? 'text-3xl' : 'text-xl'} font-black italic`} style={{ color: customization.secondaryColor }}>#{selectedBudget.id.substring(0, 8)}</p>
              <p className="text-[10px] font-bold text-gray-400 mt-2">{new Date(selectedBudget.date).toLocaleDateString('pt-PT')}</p>
            </div>
          </div>

          {/* Info Grid */}
          <div className={`grid ${isModern ? 'grid-cols-1' : 'grid-cols-2'} gap-10 mb-12`}>
            <div className={`${isModern ? 'bg-blue-50/50 p-10 rounded-[40px]' : isMinimal ? 'p-0' : 'bg-gray-50 p-8 rounded-[24px]'} border border-gray-100`}>
              <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-3">Cliente</p>
              <p className={`${isModern ? 'text-2xl' : 'text-lg'} font-black text-gray-800 uppercase italic leading-tight`}>{customer?.name}</p>
              <div className="mt-2 space-y-1">
                <p className="text-xs font-bold text-gray-500 flex items-center gap-2"><MapPin size={12} /> {customer?.address}</p>
                <p className="text-xs font-bold text-gray-500 flex items-center gap-2"><Phone size={12} /> {customer?.phone}</p>
              </div>
            </div>
            <div className={`${isModern ? 'bg-gray-50 p-10 rounded-[40px]' : isMinimal ? 'p-0' : 'bg-gray-50 p-8 rounded-[24px]'} border border-gray-100`}>
              <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-3">Dados de Faturação</p>
              <p className="text-xs font-black text-gray-800 uppercase italic">{customization.companyName}</p>
              <div className="mt-2 space-y-1">
                <p className="text-[10px] font-medium text-gray-500">{customization.companyAddress}</p>
                <p className="text-[10px] font-medium text-gray-500">{customization.companyEmail}</p>
                <p className="text-[10px] font-medium text-gray-500">{customization.companyPhone}</p>
              </div>
            </div>
          </div>

          {/* Items Table */}
          <div className="flex-1">
             <table className="w-full">
               <thead>
                 <tr className={`${isMinimal ? 'border-b' : 'border-b-2'} border-gray-100 text-[10px] font-black text-gray-400 uppercase tracking-widest`}>
                   <th className="py-4 px-6 text-left">Descrição</th>
                   <th className="py-4 px-6 text-center">Qtd</th>
                   <th className="py-4 px-6 text-right">Preço Un.</th>
                   <th className="py-4 px-6 text-right">Total</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-gray-50">
                 {selectedBudget.items.map((item, idx) => (
                   <tr key={idx} className="text-[11px] text-gray-700 hover:bg-gray-50/50 transition-colors">
                     <td className="py-5 px-6 font-bold">{item.description}</td>
                     <td className="py-5 px-6 text-center font-medium">{item.quantity} {item.unit}</td>
                     <td className="py-5 px-6 text-right font-medium">{formatCurrency(item.price)}</td>
                     <td className="py-5 px-6 text-right font-black" style={{ color: customization.primaryColor }}>{formatCurrency(item.price * item.quantity)}</td>
                   </tr>
                 ))}
               </tbody>
             </table>
          </div>

          {/* Footer / Totals */}
          <div className={`mt-16 flex flex-col md:flex-row justify-between items-end gap-10 ${isMinimal ? 'border-t pt-10' : ''}`}>
            <div className="flex-1">
              <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-3">Notas e Condições</p>
              <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100 italic text-[10px] font-medium text-gray-500 leading-relaxed">
                {selectedBudget.notes || 'Validade da proposta: 15 dias. Pagamento por transferência bancária.'}
              </div>
            </div>
            <div 
              className={`${isModern ? 'rounded-[40px] p-12' : isMinimal ? 'rounded-none p-8' : 'rounded-[32px] p-10'} text-white w-full md:w-80 flex flex-col gap-2 shadow-2xl`}
              style={{ backgroundColor: customization.primaryColor }}
            >
               <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Total da Proposta</p>
               <span className={`${isModern ? 'text-5xl' : 'text-4xl'} font-black italic tracking-tighter`}>{formatCurrency(selectedBudget.total)}</span>
               <p className="text-[8px] font-bold opacity-40 uppercase mt-2">IVA Incluído à taxa legal em vigor</p>
            </div>
          </div>

          <footer className="mt-12 pt-8 border-t border-gray-50 flex justify-between items-center opacity-30">
            <p className="text-[8px] font-black uppercase tracking-widest text-gray-400">Gerado por PoolMaster Pro • {new Date().getFullYear()}</p>
            <div className="flex gap-4">
              <Waves size={16} />
              <Sparkles size={16} />
            </div>
          </footer>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-20">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <h2 className="text-4xl font-black text-gray-900 tracking-tight uppercase italic">Gestão de <span className="text-blue-600">Propostas</span></h2>
        <button 
          onClick={() => {
            setNewBudget({
              customerId: '', items: [], status: 'pendente', notes: '', vatRegime: 'isento',
              paymentMethod: 'Transferência Bancária', validityDays: 15
            });
            setView('editor');
          }}
          className="bg-blue-900 text-white px-10 py-5 rounded-[24px] font-black uppercase text-[11px] shadow-2xl shadow-blue-900/20 hover:bg-blue-800 transition-all flex items-center gap-3"
        >
          <Plus size={20} /> Nova Proposta
        </button>
      </header>
      <div className="grid grid-cols-1 gap-8">
        {budgets.map((budget: any) => (
          <div key={budget.id} className="bg-white rounded-[48px] p-10 border border-gray-100 shadow-sm flex flex-col md:flex-row justify-between items-center gap-10 group hover:border-blue-100 transition-all">
              <div className="flex items-center gap-6">
                <div className="bg-blue-50 p-5 rounded-3xl text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all">
                  <FileText size={32} />
                </div>
                <div>
                  <h4 className="text-3xl font-black text-gray-900 uppercase italic leading-none">{customers.find((c: any) => c.id === budget.customerId)?.name || 'Cliente Removido'}</h4>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-2">Emitido em {new Date(budget.date).toLocaleDateString('pt-PT')}</p>
                </div>
              </div>
              <div className="flex flex-col md:items-end gap-6">
                <div className="text-4xl font-black text-blue-800 italic tracking-tighter">{formatCurrency(budget.total)}</div>
                <div className="flex gap-3">
                  <button 
                    onClick={() => {
                      if (confirm('Tem a certeza que deseja remover esta proposta?')) {
                        setBudgets(budgets.filter((b: any) => b.id !== budget.id));
                      }
                    }}
                    className="p-5 text-red-400 hover:bg-red-50 rounded-[24px] transition-all"
                  >
                    <Trash2 size={24} />
                  </button>
                  <button onClick={() => { setSelectedBudget(budget); setView('preview'); }} className="bg-blue-800 text-white px-10 py-5 rounded-[24px] font-black uppercase text-[11px] shadow-lg shadow-blue-800/10 hover:bg-blue-900 transition-all">Consultar Proposta</button>
                </div>
              </div>
          </div>
        ))}
        {budgets.length === 0 && (
          <div className="py-20 text-center opacity-20 border-4 border-dashed border-gray-100 rounded-[60px]">
             <FileText size={64} className="mx-auto mb-6" />
             <p className="text-xl font-black uppercase tracking-widest">Nenhuma proposta emitida</p>
          </div>
        )}
      </div>
    </div>
  );
};
