
import React, { useState, useEffect } from 'react';
import { AppSettings, DocumentCustomization } from '../types';
import { DEFAULT_SETTINGS, DEFAULT_CUSTOMIZATION } from '../constants';
import { 
  Settings, 
  Globe, 
  Key, 
  Cloud, 
  Share2, 
  Save, 
  Download, 
  Upload,
  CheckCircle2,
  ShieldCheck,
  Users,
  Lock,
  Palette,
  Layout as LayoutIcon,
  Building2,
  Image as ImageIcon,
  FileText,
  ClipboardList,
  Eye,
  X,
  Waves,
  Sparkles,
  MapPin,
  Phone,
  Calendar,
  Activity,
  Package,
  MessageSquareMore,
  CreditCard,
  Check,
  Loader2
} from 'lucide-react';

const formatCurrency = (val: number, decimals: number = 2) => {
  return new Intl.NumberFormat('en-US', { 
    minimumFractionDigits: decimals, 
    maximumFractionDigits: decimals 
  }).format(val) + '€';
};

const SAMPLE_BUDGET = {
  id: 'SAMPLE-001',
  date: new Date().toISOString(),
  items: [
    { description: 'Limpeza de Filtro de Areia', quantity: 1, unit: 'un', price: 45 },
    { description: 'Tratamento de Choque (Cloro)', quantity: 5, unit: 'kg', price: 8.5 },
    { description: 'Mão de Obra Especializada', quantity: 2, unit: 'h', price: 35 }
  ],
  total: 157.5,
  notes: 'Validade da proposta: 15 dias. Pagamento por transferência bancária.'
};

const SAMPLE_REPORT = {
  id: 'REP-SAMPLE-001',
  date: new Date().toISOString(),
  ph: 7.2,
  cloroLivre: 1.5,
  alcalinidade: 100,
  temperatura: 24,
  notes: 'Piscina em excelentes condições. Filtração ajustada para 8h diárias.',
  paymentInfo: { amount: 65, referenceMonth: 'Março' },
  tasks: { skimmer: true, waterLine: true, vacuum: true, surfaceSkimming: true },
  productsAdded: [{ name: 'Cloro Pastilhas', quantity: 2, unit: 'un' }]
};

const TASK_LABELS: Record<string, string> = {
  skimmer: 'Limpeza Skimmers',
  waterLine: 'Limpeza Linha Água',
  vacuum: 'Aspiração de Fundo',
  surfaceSkimming: 'Limpeza Superfície'
};

interface SettingsViewProps {
  onSettingsUpdate: (settings: AppSettings) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ onSettingsUpdate }) => {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [isSaved, setIsSaved] = useState(false);
  const [previewType, setPreviewType] = useState<'budget' | 'report' | null>(null);

  useEffect(() => {
    const savedSettings = localStorage.getItem('pool_app_settings');
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings));
    }
  }, []);

  const handleSave = () => {
    localStorage.setItem('pool_app_settings', JSON.stringify(settings));
    onSettingsUpdate(settings);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const exportSettings = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(settings));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "poolmaster_settings.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const importSettings = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const imported = JSON.parse(e.target?.result as string);
          setSettings(imported);
          localStorage.setItem('pool_app_settings', JSON.stringify(imported));
          setIsSaved(true);
          setTimeout(() => setIsSaved(false), 3000);
        } catch (err) {
          alert("Erro ao importar ficheiro. Verifique se o formato JSON é válido.");
        }
      };
      reader.readAsText(file);
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'budget' | 'report') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const key = type === 'budget' ? 'budgetCustomization' : 'reportCustomization';
        setSettings(prev => ({
          ...prev,
          [key]: { ...prev[key], logo: reader.result as string }
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const updateCustomization = (type: 'budget' | 'report', field: keyof DocumentCustomization, value: any) => {
    const key = type === 'budget' ? 'budgetCustomization' : 'reportCustomization';
    setSettings(prev => ({
      ...prev,
      [key]: { ...prev[key], [field]: value }
    }));
  };

  const BudgetPreview = ({ customization }: { customization: DocumentCustomization }) => {
    const isModern = customization.layout === 'modern';
    const isMinimal = customization.layout === 'minimal';
    const isStandard = customization.layout === 'standard' || !customization.layout;

    return (
      <div 
        className={`bg-white w-full max-w-[800px] border border-gray-100 flex flex-col ${isModern ? 'rounded-[48px] p-12 md:p-20' : isMinimal ? 'rounded-none p-8 md:p-12' : 'rounded-sm p-10 md:p-16'} min-h-[1000px] shadow-inner`}
        style={{ 
          fontFamily: isStandard ? 'serif' : 'sans-serif',
          borderColor: isMinimal ? '#e5e7eb' : 'transparent'
        }}
      >
        <div 
          className={`flex justify-between items-start mb-12 ${isMinimal ? 'border-b pb-8' : 'border-b-2 pb-10'}`}
          style={{ borderColor: isMinimal ? '#f3f4f6' : customization.primaryColor }}
        >
          <div className="flex items-center gap-6">
            {customization.logo ? (
              <img src={customization.logo} alt="Logo" className={`${isModern ? 'w-24 h-24' : 'w-20 h-20'} object-contain`} />
            ) : (
              <div className="bg-blue-600 p-4 rounded-2xl text-white shadow-lg" style={{ backgroundColor: customization.primaryColor }}><Waves size={32} /></div>
            )}
            <div>
              <h1 className={`${isModern ? 'text-3xl' : 'text-2xl'} font-black uppercase italic leading-none`} style={{ color: customization.primaryColor }}>{customization.companyName}</h1>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-2">NIF: {customization.companyNif}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Orçamento Nº</p>
            <p className={`${isModern ? 'text-2xl' : 'text-xl'} font-black italic`} style={{ color: customization.secondaryColor }}>#{SAMPLE_BUDGET.id}</p>
            <p className="text-[10px] font-bold text-gray-400 mt-2">{new Date(SAMPLE_BUDGET.date).toLocaleDateString('pt-PT')}</p>
          </div>
        </div>

        <div className={`grid ${isModern ? 'grid-cols-1' : 'grid-cols-2'} gap-10 mb-12`}>
          <div className={`${isModern ? 'bg-blue-50/50 p-8 rounded-[40px]' : isMinimal ? 'p-0' : 'bg-gray-50 p-6 rounded-[24px]'} border border-gray-100`}>
            <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-3">Cliente</p>
            <p className={`${isModern ? 'text-xl' : 'text-lg'} font-black text-gray-800 uppercase italic leading-tight`}>Cliente Exemplo LDA</p>
            <div className="mt-2 space-y-1">
              <p className="text-[10px] font-bold text-gray-500 flex items-center gap-2"><MapPin size={10} /> Rua do Exemplo, 123, Porto</p>
              <p className="text-[10px] font-bold text-gray-500 flex items-center gap-2"><Phone size={10} /> 912 345 678</p>
            </div>
          </div>
          <div className={`${isModern ? 'bg-gray-50 p-8 rounded-[40px]' : isMinimal ? 'p-0' : 'bg-gray-50 p-6 rounded-[24px]'} border border-gray-100`}>
            <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-3">Dados de Faturação</p>
            <p className="text-xs font-black text-gray-800 uppercase italic">{customization.companyName}</p>
            <div className="mt-2 space-y-1">
              <p className="text-[9px] font-medium text-gray-500">{customization.companyAddress}</p>
              <p className="text-[9px] font-medium text-gray-500">{customization.companyEmail}</p>
            </div>
          </div>
        </div>

        <div className="flex-1">
           <table className="w-full">
             <thead>
               <tr className={`${isMinimal ? 'border-b' : 'border-b-2'} border-gray-100 text-[10px] font-black text-gray-400 uppercase tracking-widest`}>
                 <th className="py-4 px-6 text-left">Descrição</th>
                 <th className="py-4 px-6 text-center">Qtd</th>
                 <th className="py-4 px-6 text-right">Total</th>
               </tr>
             </thead>
             <tbody className="divide-y divide-gray-50">
               {SAMPLE_BUDGET.items.map((item, idx) => (
                 <tr key={idx} className="text-[11px] text-gray-700 hover:bg-gray-50/50 transition-colors">
                   <td className="py-5 px-6 font-bold">{item.description}</td>
                   <td className="py-5 px-6 text-center font-medium">{item.quantity} {item.unit}</td>
                   <td className="py-5 px-6 text-right font-black" style={{ color: customization.primaryColor }}>{formatCurrency(item.price * item.quantity)}</td>
                 </tr>
               ))}
             </tbody>
           </table>
        </div>

        <div className={`mt-16 flex flex-col md:flex-row justify-between items-end gap-10 ${isMinimal ? 'border-t pt-10' : ''}`}>
          <div className="flex-1">
            <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-3">Notas e Condições</p>
            <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100 italic text-[10px] font-medium text-gray-500 leading-relaxed">
              {SAMPLE_BUDGET.notes}
            </div>
          </div>
          <div 
            className={`${isModern ? 'rounded-[40px] p-10' : isMinimal ? 'rounded-none p-8' : 'rounded-[32px] p-10'} text-white w-full md:w-64 flex flex-col gap-2 shadow-2xl`}
            style={{ backgroundColor: customization.primaryColor }}
          >
             <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Total</p>
             <span className={`${isModern ? 'text-4xl' : 'text-3xl'} font-black italic tracking-tighter`}>{formatCurrency(SAMPLE_BUDGET.total)}</span>
          </div>
        </div>
      </div>
    );
  };

  const ReportPreview = ({ customization }: { customization: DocumentCustomization }) => {
    const isModern = customization.layout === 'modern';
    const isMinimal = customization.layout === 'minimal';
    const isStandard = customization.layout === 'standard' || !customization.layout;

    return (
      <div 
        className={`bg-white w-full max-w-[800px] border border-gray-100 flex flex-col ${isModern ? 'rounded-[48px] p-12 md:p-20' : isMinimal ? 'rounded-none p-8 md:p-12' : 'rounded-sm p-10 md:p-16'} min-h-[1000px] shadow-inner`}
        style={{ 
          fontFamily: isStandard ? 'serif' : 'sans-serif',
          borderColor: isMinimal ? '#e5e7eb' : 'transparent'
        }}
      >
        <div 
          className={`flex justify-between items-start mb-12 ${isMinimal ? 'border-b pb-8' : 'border-b-2 pb-10'}`} 
          style={{ borderColor: isMinimal ? '#f3f4f6' : customization.primaryColor }}
        >
          <div className="flex items-center gap-6">
            {customization.logo ? (
              <img src={customization.logo} alt="Logo" className={`${isModern ? 'h-24' : 'h-20'} w-auto object-contain`} />
            ) : (
              <div className="bg-blue-900 p-4 rounded-2xl text-white shadow-lg" style={{ backgroundColor: customization.primaryColor }}>
                <Waves size={32} />
              </div>
            )}
            <div>
              <h1 className={`${isModern ? 'text-3xl' : 'text-2xl'} font-black uppercase italic leading-none`} style={{ color: customization.primaryColor }}>{customization.companyName}</h1>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] mt-2">Relatório Técnico</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest" style={{ color: customization.primaryColor }}>Data da Visita</p>
            <p className={`${isModern ? 'text-2xl' : 'text-xl'} font-black text-gray-900 italic`}>{new Date().toLocaleDateString('pt-PT')}</p>
          </div>
        </div>

        <div className={`grid ${isModern ? 'grid-cols-1' : 'grid-cols-2'} gap-8 mb-12`}>
           <div className={`${isModern ? 'bg-blue-50/50 p-8 rounded-[40px]' : isMinimal ? 'p-0' : 'bg-blue-50/50 p-6 rounded-[40px]'} border border-blue-100`}>
              <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-2" style={{ color: customization.primaryColor }}>Cliente</p>
              <p className={`${isModern ? 'text-2xl' : 'text-xl'} font-black text-blue-900 uppercase italic leading-tight`}>Maria Santos</p>
              <div className="flex flex-col gap-1 mt-2">
                 <p className="text-[10px] font-bold text-gray-500 flex items-center gap-2"><MapPin size={10} /> Avenida da Boavista, Porto</p>
              </div>
           </div>
           <div className={`${isModern ? 'bg-gray-50 p-8 rounded-[40px]' : isMinimal ? 'p-0' : 'bg-gray-50 p-6 rounded-[40px]'} border border-gray-100`}>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Piscina & Equipamento</p>
              <p className={`${isModern ? 'text-2xl' : 'text-xl'} font-black text-gray-900 uppercase italic leading-tight`}>Piscina Principal</p>
              <div className="mt-3">
                 <p className="text-[10px] font-bold text-gray-600 bg-white/80 p-2 rounded-xl border border-gray-200 inline-block">
                    50.0 m³ • Tela • Encastrada
                 </p>
              </div>
           </div>
        </div>

        <div className="mb-12">
            <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.3em] mb-6 flex items-center gap-3">
              <Activity size={16} style={{ color: customization.primaryColor }} /> Análise Química
            </h3>
            <div className="grid grid-cols-4 gap-4">
              {[
                { l: 'pH', v: '7.2', c: 'text-blue-600' },
                { l: 'Cloro L.', v: '1.5 ppm', c: 'text-orange-500' },
                { l: 'Alcalinidade', v: '100 ppm', c: 'text-green-600' },
                { l: 'Temp.', v: '24°C', c: 'text-red-500' },
              ].map((stat, i) => (
                <div key={i} className={`${isModern ? 'bg-gray-50 border-none p-6' : 'bg-white border-2 border-gray-50 p-4'} rounded-3xl text-center shadow-sm`}>
                  <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">{stat.l}</p>
                  <p className={`text-xl font-black ${stat.c}`}>{stat.v}</p>
                </div>
              ))}
            </div>
        </div>

        <div className={`grid ${isModern ? 'grid-cols-1' : 'grid-cols-2'} gap-12 mb-12`}>
          <div>
            <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.3em] mb-6 flex items-center gap-3">
              <ShieldCheck size={16} style={{ color: customization.primaryColor }} /> Tarefas Realizadas
            </h3>
            <div className="grid grid-cols-1 gap-y-3">
              {['skimmer', 'waterLine', 'vacuum'].map(k => (
                <div key={k} className="flex items-center gap-3 text-gray-600">
                  <div className="w-5 h-5 rounded-lg bg-green-100 flex items-center justify-center text-green-600">
                    <Check size={12} strokeWidth={4} />
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-wider">
                    {TASK_LABELS[k]}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.3em] mb-6 flex items-center gap-3">
              <Package size={16} style={{ color: customization.primaryColor }} /> Consumíveis
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-4 bg-gray-50 rounded-2xl border border-gray-100">
                <p className="text-xs font-black text-blue-900 uppercase italic">Cloro Pastilhas</p>
                <p className="text-sm font-black text-blue-600 italic">2 un</p>
              </div>
            </div>
          </div>
        </div>

        <div className={`${isModern ? 'rounded-[60px] p-10' : 'rounded-[48px] p-8'} shadow-xl flex justify-between items-center mb-12 text-white`} style={{ backgroundColor: customization.primaryColor }}>
           <div>
              <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-60">Valor</p>
              <p className={`${isModern ? 'text-4xl' : 'text-3xl'} font-black italic tracking-tighter`}>{formatCurrency(65)}</p>
           </div>
           <div className="text-right">
              <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-60">Mês</p>
              <p className="text-xl font-black italic uppercase">Março</p>
           </div>
        </div>

        <footer className="mt-auto pt-12 border-t border-gray-100 flex justify-between items-center">
           <div>
              <p className="text-[9px] font-black text-gray-300 uppercase tracking-[0.3em]">Sistema PoolMaster Pro</p>
              <p className="text-[8px] font-bold text-gray-200 uppercase mt-1">Técnico: {customization.technicianName}</p>
           </div>
           <div className="flex items-center gap-6 opacity-20">
              <Waves size={24} className="text-blue-900" />
              <Sparkles size={24} className="text-blue-900" />
           </div>
        </footer>
      </div>
    );
  };

  const CustomizationSection = ({ type, title, icon }: { type: 'budget' | 'report', title: string, icon: React.ReactNode }) => {
    const data = type === 'budget' ? settings.budgetCustomization : settings.reportCustomization;
    
    return (
      <section className="bg-white p-6 md:p-10 rounded-[32px] md:rounded-[60px] shadow-xl border border-gray-50 space-y-6 md:space-y-8 relative overflow-hidden group">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-3 md:gap-4">
            <div className="bg-blue-100 p-2.5 md:p-3 rounded-xl md:rounded-2xl text-blue-600">{icon}</div>
            <h3 className="text-lg md:text-xl font-black text-blue-900 uppercase italic">{title}</h3>
          </div>
          <button 
            onClick={() => setPreviewType(type)}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-600 transition-all shadow-lg"
          >
            <Eye size={16} /> Pré-visualizar
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
          {/* Logo */}
          <div className="space-y-3">
            <label className="text-[8px] md:text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">Logótipo do Documento</label>
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-2xl border-2 border-dashed border-gray-200 flex items-center justify-center overflow-hidden bg-gray-50">
                {data.logo ? (
                  <img src={data.logo} alt="Logo" className="w-full h-full object-contain" />
                ) : (
                  <ImageIcon size={24} className="text-gray-300" />
                )}
              </div>
              <div className="flex-1">
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={(e) => handleLogoUpload(e, type)}
                  className="hidden" 
                  id={`logo-upload-${type}`}
                />
                <label 
                  htmlFor={`logo-upload-${type}`}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-xl text-[10px] font-black uppercase tracking-widest cursor-pointer hover:bg-blue-600 hover:text-white transition-all"
                >
                  <Upload size={14} /> Carregar Logo
                </label>
                {data.logo && (
                  <button 
                    onClick={() => updateCustomization(type, 'logo', undefined)}
                    className="block mt-2 text-[8px] font-black text-red-400 uppercase tracking-widest hover:text-red-600"
                  >
                    Remover
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Layout */}
          <div className="space-y-3">
            <label className="text-[8px] md:text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">Disposição / Layout</label>
            <div className="grid grid-cols-3 gap-2">
              {(['standard', 'modern', 'minimal'] as const).map(l => (
                <button
                  key={l}
                  onClick={() => updateCustomization(type, 'layout', l)}
                  className={`py-3 rounded-xl border-2 text-[8px] font-black uppercase tracking-widest transition-all ${data.layout === l ? 'bg-blue-600 border-blue-600 text-white shadow-md' : 'bg-gray-50 border-transparent text-gray-400 hover:border-blue-100'}`}
                >
                  {l === 'standard' ? 'Padrão' : l === 'modern' ? 'Moderno' : 'Minimal'}
                </button>
              ))}
            </div>
          </div>

          {/* Cores */}
          <div className="space-y-3">
            <label className="text-[8px] md:text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">Cores do Documento</label>
            <div className="flex gap-4">
              <div className="flex-1 space-y-1">
                <p className="text-[7px] font-bold text-gray-400 uppercase">Primária</p>
                <div className="flex items-center gap-2">
                  <input 
                    type="color" 
                    value={data.primaryColor}
                    onChange={(e) => updateCustomization(type, 'primaryColor', e.target.value)}
                    className="w-8 h-8 rounded-lg cursor-pointer overflow-hidden border-none p-0"
                  />
                  <span className="text-[10px] font-mono font-bold text-gray-600 uppercase">{data.primaryColor}</span>
                </div>
              </div>
              <div className="flex-1 space-y-1">
                <p className="text-[7px] font-bold text-gray-400 uppercase">Secundária</p>
                <div className="flex items-center gap-2">
                  <input 
                    type="color" 
                    value={data.secondaryColor}
                    onChange={(e) => updateCustomization(type, 'secondaryColor', e.target.value)}
                    className="w-8 h-8 rounded-lg cursor-pointer overflow-hidden border-none p-0"
                  />
                  <span className="text-[10px] font-mono font-bold text-gray-600 uppercase">{data.secondaryColor}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Dados da Empresa */}
        <div className="pt-6 border-t border-gray-100 space-y-4 relative z-10">
          <div className="flex items-center gap-2">
            <Building2 size={14} className="text-gray-400" />
            <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Dados da Empresa no Documento</h4>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[7px] font-black text-gray-400 uppercase tracking-widest ml-2">Nome Comercial</label>
              <input 
                type="text"
                value={data.companyName}
                onChange={(e) => updateCustomization(type, 'companyName', e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-gray-50 border-2 border-transparent focus:border-blue-500 outline-none font-bold text-xs shadow-inner transition-all"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[7px] font-black text-gray-400 uppercase tracking-widest ml-2">NIF / Identificação</label>
              <input 
                type="text"
                value={data.companyNif}
                onChange={(e) => updateCustomization(type, 'companyNif', e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-gray-50 border-2 border-transparent focus:border-blue-500 outline-none font-bold text-xs shadow-inner transition-all"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[7px] font-black text-gray-400 uppercase tracking-widest ml-2">Contacto Telefónico</label>
              <input 
                type="text"
                value={data.companyPhone}
                onChange={(e) => updateCustomization(type, 'companyPhone', e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-gray-50 border-2 border-transparent focus:border-blue-500 outline-none font-bold text-xs shadow-inner transition-all"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[7px] font-black text-gray-400 uppercase tracking-widest ml-2">Email de Contacto</label>
              <input 
                type="text"
                value={data.companyEmail}
                onChange={(e) => updateCustomization(type, 'companyEmail', e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-gray-50 border-2 border-transparent focus:border-blue-500 outline-none font-bold text-xs shadow-inner transition-all"
              />
            </div>
            <div className="space-y-1 md:col-span-2">
              <label className="text-[7px] font-black text-gray-400 uppercase tracking-widest ml-2">Morada / Sede</label>
              <input 
                type="text"
                value={data.companyAddress}
                onChange={(e) => updateCustomization(type, 'companyAddress', e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-gray-50 border-2 border-transparent focus:border-blue-500 outline-none font-bold text-xs shadow-inner transition-all"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[7px] font-black text-gray-400 uppercase tracking-widest ml-2">Nome do Técnico</label>
              <input 
                type="text"
                value={data.technicianName || ''}
                onChange={(e) => updateCustomization(type, 'technicianName', e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-gray-50 border-2 border-transparent focus:border-blue-500 outline-none font-bold text-xs shadow-inner transition-all"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[7px] font-black text-gray-400 uppercase tracking-widest ml-2">Cédula / Licença</label>
              <input 
                type="text"
                value={data.technicianLicense || ''}
                onChange={(e) => updateCustomization(type, 'technicianLicense', e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-gray-50 border-2 border-transparent focus:border-blue-500 outline-none font-bold text-xs shadow-inner transition-all"
              />
            </div>
          </div>
        </div>
      </section>
    );
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-20">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-white p-6 md:p-8 rounded-[32px] md:rounded-[48px] shadow-sm border border-gray-100">
        <div>
           <div className="flex items-center gap-3 mb-1">
              <div className="bg-blue-900 p-2 rounded-xl text-white"><Settings size={18} className="md:w-5 md:h-5" /></div>
              <h2 className="text-2xl md:text-3xl font-black text-blue-900 tracking-tighter uppercase italic">Configurações <span className="text-orange-500">Gerais</span></h2>
           </div>
           <p className="text-gray-400 font-bold text-[8px] md:text-[10px] uppercase tracking-widest ml-10 md:ml-12">Personalize a sua experiência PoolMaster Pro</p>
        </div>
        
        <button 
          onClick={handleSave}
          className={`w-full md:w-auto flex items-center justify-center gap-3 px-6 md:px-8 py-3 md:py-4 rounded-xl md:rounded-2xl font-black text-[10px] md:text-xs uppercase tracking-widest transition-all shadow-xl ${isSaved ? 'bg-green-500 text-white' : 'bg-blue-900 text-white hover:bg-orange-500'}`}
        >
          {isSaved ? <CheckCircle2 size={16} className="md:w-[18px] md:h-[18px]" /> : <Save size={16} className="md:w-[18px] md:h-[18px]" />}
          {isSaved ? 'Guardado' : 'Guardar Alterações'}
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
        <CustomizationSection type="budget" title="Modelos de Orçamentos" icon={<FileText size={20} className="md:w-6 md:h-6" />} />
        <CustomizationSection type="report" title="Modelos de Relatórios" icon={<ClipboardList size={20} className="md:w-6 md:h-6" />} />

        {/* Idioma e Região */}
        <section className="bg-white p-6 md:p-10 rounded-[32px] md:rounded-[60px] shadow-xl border border-gray-50 space-y-6 md:space-y-8 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6 md:p-10 opacity-5 pointer-events-none group-hover:rotate-12 transition-transform"><Globe size={80} className="md:w-[120px] md:h-[120px]" /></div>
          
          <div className="flex items-center gap-3 md:gap-4 relative z-10">
            <div className="bg-blue-100 p-2.5 md:p-3 rounded-xl md:rounded-2xl text-blue-600"><Globe size={20} className="md:w-6 md:h-6" /></div>
            <h3 className="text-lg md:text-xl font-black text-blue-900 uppercase italic">Idioma e Região</h3>
          </div>

          <div className="space-y-3 md:space-y-4 relative z-10">
            <label className="text-[8px] md:text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">Selecione o Idioma da Interface</label>
            <div className="grid grid-cols-2 gap-2 md:gap-3">
              {[
                { id: 'pt', label: 'Português', flag: '🇵🇹' },
                { id: 'en', label: 'English', flag: '🇬🇧' },
                { id: 'es', label: 'Español', flag: '🇪🇸' },
                { id: 'fr', label: 'Français', flag: '🇫🇷' }
              ].map(lang => (
                <button
                  key={lang.id}
                  onClick={() => setSettings({...settings, language: lang.id as any})}
                  className={`flex items-center gap-2 md:gap-3 p-4 md:p-5 rounded-2xl md:rounded-3xl border-2 transition-all font-bold ${settings.language === lang.id ? 'bg-blue-50 border-blue-600 text-blue-900 shadow-lg' : 'bg-gray-50 border-transparent text-gray-400 hover:border-blue-100'}`}
                >
                  <span className="text-xl md:text-2xl">{lang.flag}</span>
                  <span className="text-xs md:text-sm">{lang.label}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Segurança e Acesso */}
        <section className="bg-white p-6 md:p-10 rounded-[32px] md:rounded-[60px] shadow-xl border border-gray-50 space-y-6 md:space-y-8 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6 md:p-10 opacity-5 pointer-events-none group-hover:rotate-12 transition-transform"><Lock size={80} className="md:w-[120px] md:h-[120px]" /></div>
          
          <div className="flex items-center gap-3 md:gap-4 relative z-10">
            <div className="bg-orange-100 p-2.5 md:p-3 rounded-xl md:rounded-2xl text-orange-600"><Key size={20} className="md:w-6 md:h-6" /></div>
            <h3 className="text-lg md:text-xl font-black text-blue-900 uppercase italic">Segurança e Acesso</h3>
          </div>

          <div className="space-y-4 md:space-y-6 relative z-10">
            <div className="space-y-1.5 md:space-y-2">
              <label className="text-[8px] md:text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">Chave de Acesso Mestra</label>
              <div className="relative">
                <Lock className="absolute left-4 md:left-5 top-1/2 -translate-y-1/2 text-gray-300 md:w-[18px] md:h-[18px]" size={16} />
                <input 
                  type="password"
                  value={settings.accessKey}
                  onChange={e => setSettings({...settings, accessKey: e.target.value})}
                  placeholder="Defina a sua chave de acesso..."
                  className="w-full pl-12 md:pl-14 pr-4 md:pr-5 py-3.5 md:py-5 rounded-2xl md:rounded-3xl bg-gray-50 border-2 border-transparent focus:border-blue-500 outline-none font-bold text-xs md:text-sm shadow-inner transition-all"
                />
              </div>
              <p className="text-[8px] md:text-[9px] font-bold text-gray-400 uppercase tracking-tight ml-2">Esta chave será solicitada para ações críticas e exportação de dados.</p>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 md:p-6 bg-blue-50 rounded-[24px] md:rounded-[32px] border border-blue-100 gap-4">
              <div className="flex items-center gap-3 md:gap-4">
                <div className="bg-white p-2.5 md:p-3 rounded-xl md:rounded-2xl shadow-sm text-blue-600"><Cloud size={18} className="md:w-5 md:h-5" /></div>
                <div>
                  <p className="text-[10px] font-black text-blue-900 uppercase tracking-widest">Sincronização em Nuvem & Multi-Dispositivo</p>
                  <p className="text-[9px] font-bold text-blue-400 uppercase">Ativo: Sincronização em tempo real entre dispositivos</p>
                </div>
              </div>
              <button 
                onClick={() => setSettings({...settings, saveToCloud: !settings.saveToCloud})}
                className={`w-14 h-8 rounded-full transition-all relative ${settings.saveToCloud ? 'bg-blue-600' : 'bg-gray-300'}`}
              >
                <div className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-all ${settings.saveToCloud ? 'left-7' : 'left-1'}`} />
              </button>
            </div>
          </div>
        </section>

        {/* Colaboração e Funcionários */}
        <section className="bg-white p-10 rounded-[60px] shadow-xl border border-gray-50 space-y-8 relative overflow-hidden group lg:col-span-2">
          <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none group-hover:rotate-12 transition-transform"><Users size={120} /></div>
          
          <div className="flex items-center gap-4 relative z-10">
            <div className="bg-purple-100 p-3 rounded-2xl text-purple-600"><Share2 size={24} /></div>
            <h3 className="text-xl font-black text-blue-900 uppercase italic">Colaboração e Funcionários</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">Chave de Partilha de Tarefas</label>
                <div className="relative">
                  <Share2 className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                  <input 
                    type="text"
                    value={settings.employeeTaskSharingKey}
                    onChange={e => setSettings({...settings, employeeTaskSharingKey: e.target.value})}
                    placeholder="Ex: EQUIPE-NORTE-2024"
                    className="w-full pl-14 pr-5 py-5 rounded-3xl bg-gray-50 border-2 border-transparent focus:border-blue-500 outline-none font-bold text-sm shadow-inner transition-all"
                  />
                </div>
                <p className="text-[9px] font-bold text-gray-400 uppercase tracking-tight ml-2">Utilize esta chave para que os funcionários possam aceder à agenda de hoje.</p>
              </div>
            </div>

            <div className="bg-purple-50 p-8 rounded-[40px] border border-purple-100 flex items-center gap-6">
              <div className="bg-white p-5 rounded-[24px] shadow-sm text-purple-600"><ShieldCheck size={32} /></div>
              <div>
                <p className="text-sm font-black text-purple-900 uppercase italic">Modo Funcionário Ativo</p>
                <p className="text-[10px] font-bold text-purple-400 uppercase tracking-widest mt-1">Os funcionários apenas visualizam a agenda e registram visitas. Sem acesso a finanças ou configurações.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Backup e Dados */}
        <section className="bg-gray-900 p-10 rounded-[60px] shadow-2xl space-y-8 relative overflow-hidden group lg:col-span-2">
          <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none group-hover:rotate-12 transition-transform"><Download size={120} className="text-white" /></div>
          
          <div className="flex items-center gap-4 relative z-10">
            <div className="bg-white/10 p-3 rounded-2xl text-white"><Download size={24} /></div>
            <h3 className="text-xl font-black text-white uppercase italic">Backup e Gestão de Dados</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
            <button 
              onClick={exportSettings}
              className="flex items-center justify-between p-8 bg-white/5 border border-white/10 rounded-[40px] hover:bg-white/10 transition-all group"
            >
              <div className="flex items-center gap-5">
                <div className="bg-blue-500 p-3 rounded-2xl text-white group-hover:rotate-12 transition-transform"><Download size={24} /></div>
                <div className="text-left">
                  <p className="text-sm font-black text-white uppercase italic">Exportar para Disco</p>
                  <p className="text-[9px] font-bold text-white/40 uppercase tracking-widest">Guardar ficheiro de configuração local</p>
                </div>
              </div>
            </button>

            <div className="relative">
              <input 
                type="file" 
                accept=".json" 
                onChange={importSettings}
                className="absolute inset-0 opacity-0 cursor-pointer z-20"
              />
              <button className="w-full flex items-center justify-between p-8 bg-white/5 border border-white/10 rounded-[40px] hover:bg-white/10 transition-all group">
                <div className="flex items-center gap-5">
                  <div className="bg-orange-500 p-3 rounded-2xl text-white group-hover:-rotate-12 transition-transform"><Upload size={24} /></div>
                  <div className="text-left">
                    <p className="text-sm font-black text-white uppercase italic">Importar Configurações</p>
                    <p className="text-[9px] font-bold text-white/40 uppercase tracking-widest">Restaurar de um ficheiro JSON</p>
                  </div>
                </div>
              </button>
            </div>
          </div>
        </section>
      </div>
      {/* Preview Modal */}
      {previewType && (
        <div className="fixed inset-0 z-[200] bg-blue-950/90 backdrop-blur-xl flex items-center justify-center p-4 md:p-10 animate-in fade-in duration-500 overflow-y-auto">
          <div className="bg-white w-full max-w-5xl rounded-[64px] shadow-2xl p-6 md:p-10 relative animate-in zoom-in-95 duration-500">
            <div className="absolute top-6 md:top-10 right-6 md:right-10 flex items-center gap-4 z-20">
              <button 
                onClick={() => setPreviewType(null)} 
                className="p-4 md:p-5 bg-gray-100 text-gray-400 hover:text-red-500 rounded-2xl transition-all shadow-sm"
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="flex flex-col items-center gap-8">
              <div className="text-center">
                <h3 className="text-2xl md:text-3xl font-black text-blue-900 uppercase italic">Pré-visualização do {previewType === 'budget' ? 'Orçamento' : 'Relatório'}</h3>
                <p className="text-gray-400 font-bold text-[10px] uppercase tracking-widest mt-2">Veja como o seu documento será apresentado ao cliente</p>
              </div>

              <div className="w-full max-h-[70vh] overflow-y-auto custom-scrollbar rounded-[40px] border-8 border-gray-50 p-4 md:p-10 bg-gray-100">
                {previewType === 'budget' ? (
                  <BudgetPreview customization={settings.budgetCustomization} />
                ) : (
                  <ReportPreview customization={settings.reportCustomization} />
                )}
              </div>
              
              <button 
                onClick={() => setPreviewType(null)}
                className="px-12 py-5 bg-blue-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-orange-500 transition-all shadow-xl"
              >
                Fechar Pré-visualização
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
