
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Measurement, Customer, MaintenanceFrequency, TreatmentIntensity, MeasurementTasks, ProductAdded, AppSettings, DocumentCustomization } from '../types';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { 
  Calendar, 
  Droplets, 
  MessageCircle, 
  Share2, 
  Check, 
  X,
  Search,
  Waves,
  Loader2,
  Eye,
  Download,
  Share,
  Copy,
  Mail,
  Smartphone,
  ShieldCheck,
  Zap,
  Flame,
  Snowflake,
  RefreshCw,
  Image as ImageIcon,
  Clock,
  User,
  Phone,
  MapPin,
  Sparkles,
  Settings,
  Activity,
  AlertTriangle,
  CheckCircle2,
  CreditCard,
  History,
  Package,
  MessageSquareMore,
  Layout,
  Upload,
  Palette
} from 'lucide-react';

const formatCurrency = (val: number, decimals: number = 2) => {
  return new Intl.NumberFormat('en-US', { 
    minimumFractionDigits: decimals, 
    maximumFractionDigits: decimals 
  }).format(val) + '€';
};

const COMPANY_PROFILE = {
  name: "Pedro Lúcio Piscinas",
  nif: "245 000 000",
  phone: "939 431 262",
  email: "pedroluciopiscinas@gmail.com",
  iban: "PT50 0000 0000 0000 0000 0000 0",
  technician: "Pedro Lúcio",
  license: "LP-2024-001"
};

interface ReportSettings {
  logo?: string;
  layout: 'classic' | 'modern' | 'compact';
  accentColor: string;
  showEquipment: boolean;
  showPayment: boolean;
}

const TASK_LABELS: Record<string, string> = {
  skimmer: 'Limpeza Skimmers',
  waterLine: 'Limpeza Linha Água',
  vacuum: 'Aspiração de Fundo',
  surfaceSkimming: 'Limpeza Superfície',
  brushing: 'Escovagem Paredes',
  robotCleaning: 'Manutenção Robô',
  pumpPreFilter: 'Limpeza Pré-filtro Bomba',
  chemicalAnalysis: 'Análise Química Avançada',
  waterLevelCheck: 'Ajuste Nível Água',
  leakInspection: 'Inspeção Visual Fugas',
  equipmentNoiseCheck: 'Monitorização Ruído',
  lightCheck: 'Teste Iluminação',
  timerAdjustment: 'Ajuste Relógio/Timer',
  saltCellCleaning: 'Limpeza Célula Sal',
  coverOperation: 'Operação Cobertura',
  filterWash: 'Lavagem Filtro',
  filterRinse: 'Enxaguamento Filtro',
  phProbeCalibration: 'Calibração Sonda pH',
  orpProbeCalibration: 'Calibração Sonda ORP',
  aiOperationalAnalysis: 'Análise Operacional IA'
};

const ReportContent = ({ m, customers, settings, customization }: { m: Measurement, customers: Customer[], settings: ReportSettings, customization: DocumentCustomization }) => {
  const customer = customers.find(c => c.pools.some(p => p.id === m.poolId));
  const pool = customer?.pools.find(p => p.id === m.poolId);
  const dateObj = new Date(m.date);

  const isModern = customization.layout === 'modern';
  const isMinimal = customization.layout === 'minimal';
  const isStandard = customization.layout === 'standard' || !customization.layout;
  
  return (
    <div 
      className={`w-full max-w-[800px] bg-white flex flex-col min-h-[1123px] mx-auto pdf-export-container shadow-2xl border border-gray-100 overflow-hidden ${isModern ? 'rounded-[48px] p-20' : isMinimal ? 'rounded-none p-12' : 'rounded-sm p-16'}`}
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
            <img src={customization.logo} alt="Logo" className={`${isModern ? 'h-24' : 'h-20'} w-auto object-contain`} />
          ) : (
            <div className="bg-blue-900 p-4 rounded-2xl text-white shadow-lg" style={{ backgroundColor: customization.primaryColor }}>
              <Waves size={32} />
            </div>
          )}
          <div>
            <h1 className={`${isModern ? 'text-4xl' : 'text-3xl'} font-black uppercase italic leading-none`} style={{ color: customization.primaryColor }}>{customization.companyName}</h1>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] mt-2">Relatório Técnico de Manutenção</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest" style={{ color: customization.primaryColor }}>Data da Visita</p>
          <p className={`${isModern ? 'text-2xl' : 'text-xl'} font-black text-gray-900 italic`}>{dateObj.toLocaleDateString('pt-PT')}</p>
        </div>
      </div>

      {/* Info Grid */}
      <div className={`grid ${isModern ? 'grid-cols-1' : 'grid-cols-2'} gap-8 mb-12`}>
         <div className={`${isModern ? 'bg-blue-50/50 p-10 rounded-[40px]' : isMinimal ? 'p-0' : 'bg-blue-50/50 p-8 rounded-[40px]'} border border-blue-100`}>
            <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-2" style={{ color: customization.primaryColor }}>Cliente</p>
            <p className={`${isModern ? 'text-3xl' : 'text-2xl'} font-black text-blue-900 uppercase italic leading-tight`}>{customer?.name}</p>
            <div className="flex flex-col gap-1 mt-2">
               <p className="text-xs font-bold text-gray-500 flex items-center gap-2"><MapPin size={12} /> {customer?.address}</p>
               <p className="text-xs font-bold text-gray-500 flex items-center gap-2"><Phone size={12} /> {customer?.phone}</p>
               {customer?.nif && <p className="text-xs font-bold text-gray-500 flex items-center gap-2"><CreditCard size={12} /> NIF: {customer.nif}</p>}
            </div>
         </div>
         <div className={`${isModern ? 'bg-gray-50 p-10 rounded-[40px]' : isMinimal ? 'p-0' : 'bg-gray-50 p-8 rounded-[40px]'} border border-gray-100`}>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Piscina & Equipamento</p>
            <p className={`${isModern ? 'text-3xl' : 'text-2xl'} font-black text-gray-900 uppercase italic leading-tight`}>{pool?.name || 'Piscina Principal'}</p>
            <div className="mt-3 space-y-2">
               <p className="text-xs font-bold text-gray-600 bg-white/80 p-2 rounded-xl border border-gray-200 inline-block">
                  {((pool?.volume || 0) / 1000).toFixed(1)} m³ • {pool?.type} • {pool?.installation}
               </p>
               
               {settings.showEquipment && pool?.equipment && (
                  <div className="grid grid-cols-2 gap-2 mt-4">
                     {pool.equipment.electrolysisBrand && (
                        <div className="bg-white p-3 rounded-2xl border border-gray-100 shadow-sm">
                           <p className="text-[8px] font-black text-gray-400 uppercase">Eletrólise</p>
                           <p className="text-[10px] font-bold text-blue-900">{pool.equipment.electrolysisBrand} {pool.equipment.electrolysisModel}</p>
                        </div>
                     )}
                     {pool.equipment.phDoserBrand && (
                        <div className="bg-white p-3 rounded-2xl border border-gray-100 shadow-sm">
                           <p className="text-[8px] font-black text-gray-400 uppercase">Doseadora pH</p>
                           <p className="text-[10px] font-bold text-blue-900">{pool.equipment.phDoserBrand} {pool.equipment.phDoserModel}</p>
                        </div>
                     )}
                     {pool.equipment.heatPumpBrand && (
                        <div className="bg-white p-3 rounded-2xl border border-gray-100 shadow-sm">
                           <p className="text-[8px] font-black text-gray-400 uppercase">Bomba Calor</p>
                           <p className="text-[10px] font-bold text-blue-900">{pool.equipment.heatPumpBrand} {pool.equipment.heatPumpModel}</p>
                        </div>
                     )}
                     <div className="bg-white p-3 rounded-2xl border border-gray-100 shadow-sm">
                        <p className="text-[8px] font-black text-gray-400 uppercase">Tratamento</p>
                        <p className="text-[10px] font-bold text-blue-900 uppercase">{pool.equipment.treatmentType}</p>
                     </div>
                  </div>
               )}
            </div>
         </div>
      </div>

      {/* Chemical Analysis */}
      <div className="mb-12">
          <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.3em] mb-6 flex items-center gap-3">
            <Activity size={16} style={{ color: customization.primaryColor }} /> Análise Química
          </h3>
          <div className="grid grid-cols-4 gap-4">
            {[
              { l: 'pH', v: m.ph.toFixed(1), c: 'text-blue-600' },
              { l: 'Cloro L.', v: (m.cloroLivre || m.cloro || 0).toFixed(1) + ' ppm', c: 'text-orange-500' },
              { l: 'Alcalinidade', v: (m.alcalinidade || 0) + ' ppm', c: 'text-green-600' },
              { l: 'Temp.', v: (m.temperatura || 0) + '°C', c: 'text-red-500' },
            ].map((stat, i) => (
              <div key={i} className={`${isModern ? 'bg-gray-50 border-none p-8' : 'bg-white border-2 border-gray-50 p-6'} rounded-3xl text-center shadow-sm`}>
                <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">{stat.l}</p>
                <p className={`text-2xl font-black ${stat.c}`}>{stat.v}</p>
              </div>
            ))}
          </div>
      </div>

      {/* Tasks and Products */}
      <div className={`grid ${isModern ? 'grid-cols-1' : 'grid-cols-2'} gap-12 mb-12`}>
        {m.tasks && (
          <div>
            <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.3em] mb-6 flex items-center gap-3">
              <ShieldCheck size={16} style={{ color: customization.primaryColor }} /> Tarefas Realizadas
            </h3>
            <div className="grid grid-cols-1 gap-y-3">
              {Object.entries(m.tasks).filter(([_, v]) => v === true).map(([k, _]) => (
                <div key={k} className="flex items-center gap-3 text-gray-600">
                  <div className="w-5 h-5 rounded-lg bg-green-100 flex items-center justify-center text-green-600">
                    <Check size={12} strokeWidth={4} />
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-wider">
                    {TASK_LABELS[k] || k.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {m.productsAdded && m.productsAdded.length > 0 && (
          <div>
            <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.3em] mb-6 flex items-center gap-3">
              <Package size={16} style={{ color: customization.primaryColor }} /> Consumíveis Aplicados
            </h3>
            <div className="space-y-3">
              {m.productsAdded.map((p, i) => (
                <div key={i} className="flex justify-between items-center p-4 bg-gray-50 rounded-2xl border border-gray-100">
                  <p className="text-xs font-black text-blue-900 uppercase italic">{p.name}</p>
                  <p className="text-sm font-black text-blue-600 italic">{p.quantity} {p.unit}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Notes */}
      {(m.notes || m.observations) && (
        <div className="mb-12">
          <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.3em] mb-6 flex items-center gap-3">
            <MessageSquareMore size={16} style={{ color: customization.primaryColor }} /> Notas e Observações
          </h3>
          <div className="p-8 bg-blue-50/30 rounded-[40px] border border-blue-50 italic text-blue-900 text-sm font-medium leading-relaxed">
            {m.notes || m.observations}
          </div>
        </div>
      )}

      {/* Payment */}
      {settings.showPayment && m.paymentInfo && (
        <div className={`${isModern ? 'rounded-[60px] p-12' : 'rounded-[48px] p-10'} shadow-xl flex justify-between items-center mb-12 text-white`} style={{ backgroundColor: customization.primaryColor }}>
           <div>
              <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-60">Valor da Intervenção</p>
              <p className={`${isModern ? 'text-5xl' : 'text-4xl'} font-black italic tracking-tighter`}>{formatCurrency(m.paymentInfo.amount)}</p>
           </div>
           <div className="text-right">
              <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-60">Mês de Referência</p>
              <p className="text-xl font-black italic uppercase">{m.paymentInfo.referenceMonth}</p>
           </div>
        </div>
      )}

      <footer className="mt-auto pt-12 border-t border-gray-100 flex justify-between items-center">
         <div>
            <p className="text-[9px] font-black text-gray-300 uppercase tracking-[0.3em]">Sistema Operacional PoolMaster Pro</p>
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

export const HistoryView: React.FC<any> = ({ measurements, customers, initialCustomerId, onClearFilter }) => {
  const [viewingMeasurement, setViewingMeasurement] = useState<Measurement | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCustomer, setFilterCustomer] = useState<string>(initialCustomerId || 'all');
  const [filterDate, setFilterDate] = useState<string>('');
  const [filterMonth, setFilterMonth] = useState<string>('all');
  const [filterWeek, setFilterWeek] = useState<string>('all');
  const [isExporting, setIsExporting] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [appSettings, setAppSettings] = useState<AppSettings | null>(null);
  
  const [reportSettings, setReportSettings] = useState<ReportSettings>(() => {
    const saved = localStorage.getItem('reportSettings');
    return saved ? JSON.parse(saved) : {
      layout: 'classic',
      accentColor: '#1e3a8a', // blue-900
      showEquipment: true,
      showPayment: true
    };
  });

  useEffect(() => {
    const saved = localStorage.getItem('pool_app_settings');
    if (saved) {
      const parsed = JSON.parse(saved);
      setAppSettings(parsed);
      // Sync report settings with app settings if they exist
      if (parsed.reportCustomization) {
        setReportSettings(prev => ({
          ...prev,
          logo: parsed.reportCustomization.logo || prev.logo,
          accentColor: parsed.reportCustomization.primaryColor || prev.accentColor,
          layout: parsed.reportCustomization.layout === 'standard' ? 'classic' : parsed.reportCustomization.layout === 'modern' ? 'modern' : 'compact'
        }));
      }
    }
  }, []);

  const customization = appSettings?.reportCustomization || {
    primaryColor: '#1e3a8a',
    secondaryColor: '#f97316',
    layout: 'standard',
    companyName: 'Pedro Lúcio Piscinas',
    companyNif: '245 000 000',
    companyPhone: '939 431 262',
    companyEmail: 'pedroluciopiscinas@gmail.com',
    companyAddress: 'Porto, Portugal',
    technicianName: 'Pedro Lúcio',
    technicianLicense: 'LP-2024-001',
  };

  useEffect(() => {
    localStorage.setItem('reportSettings', JSON.stringify(reportSettings));
  }, [reportSettings]);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setReportSettings(prev => ({ ...prev, logo: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const reportRef = useRef<HTMLDivElement>(null);

  const MONTHS = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  const filteredMeasurements = useMemo(() => {
    return measurements.filter((m: Measurement) => {
      const customer = customers.find((c: Customer) => c.pools.some(p => p.id === m.poolId));
      const mDate = new Date(m.date);
      
      const matchesSearch = customer?.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           m.notes?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesCustomer = filterCustomer === 'all' || customer?.id === filterCustomer;
      
      const matchesDate = !filterDate || m.date === filterDate;
      
      const matchesMonth = filterMonth === 'all' || MONTHS[mDate.getMonth()] === filterMonth;
      
      return matchesSearch && matchesCustomer && matchesDate && matchesMonth;
    }).sort((a: Measurement, b: Measurement) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [measurements, customers, searchTerm, filterCustomer, filterDate, filterMonth]);

  const handleExportPDF = async () => {
    if (!reportRef.current) return;
    setIsExporting(true);
    try {
      const canvas = await html2canvas(reportRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Relatorio_${viewingMeasurement?.id}.pdf`);
    } catch (err) {
      console.error('PDF Export failed:', err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-700 pb-24">
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
        <div>
          <h2 className="text-5xl font-black text-gray-900 tracking-tighter leading-[0.9] mb-4 uppercase italic">
            Histórico<br />de <span className="text-blue-600">Serviços</span>
          </h2>
          <p className="text-gray-400 font-bold text-lg leading-tight italic">
            Arquivo detalhado de todas as intervenções técnicas.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 bg-white p-6 rounded-[40px] shadow-xl border border-gray-100">
          <div className="relative min-w-[250px]">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
            <input 
              type="text" 
              placeholder="Pesquisar notas ou cliente..."
              className="w-full pl-12 pr-4 py-3 rounded-2xl bg-gray-50 border border-transparent focus:border-blue-500 outline-none font-bold text-xs transition-all"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>

          <select 
            value={filterCustomer}
            onChange={e => setFilterCustomer(e.target.value)}
            className="px-6 py-3 rounded-2xl bg-gray-50 border border-transparent focus:border-blue-500 outline-none font-black text-[10px] uppercase tracking-widest text-blue-900"
          >
            <option value="all">Todos os Clientes</option>
            {customers.map((c: Customer) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>

          <select 
            value={filterMonth}
            onChange={e => setFilterMonth(e.target.value)}
            className="px-6 py-3 rounded-2xl bg-gray-50 border border-transparent focus:border-blue-500 outline-none font-black text-[10px] uppercase tracking-widest text-blue-900"
          >
            <option value="all">Todos os Meses</option>
            {MONTHS.map(m => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>

          <input 
            type="date" 
            value={filterDate}
            onChange={e => setFilterDate(e.target.value)}
            className="px-6 py-3 rounded-2xl bg-gray-50 border border-transparent focus:border-blue-500 outline-none font-black text-[10px] uppercase tracking-widest text-blue-900"
          />

          {(filterCustomer !== 'all' || filterDate || filterMonth !== 'all' || searchTerm) && (
            <button 
              onClick={() => {
                setFilterCustomer('all');
                setFilterDate('');
                setFilterMonth('all');
                setSearchTerm('');
                if (onClearFilter) onClearFilter();
              }}
              className="p-3 bg-red-50 text-red-500 rounded-xl hover:bg-red-100 transition-all"
              title="Limpar Filtros"
            >
              <X size={18} />
            </button>
          )}
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
        {filteredMeasurements.length === 0 ? (
          <div className="col-span-full py-32 text-center opacity-20">
            <History size={120} className="mx-auto mb-6" />
            <p className="text-2xl font-black uppercase italic tracking-tighter">Nenhum registo encontrado com estes filtros</p>
          </div>
        ) : (
          filteredMeasurements.map((m: Measurement) => {
            const customer = customers.find((c: Customer) => c.pools.some(p => p.id === m.poolId));
            const date = new Date(m.date);
            
            return (
              <div key={m.id} className="bg-white p-10 rounded-[56px] shadow-xl border border-gray-100 group hover:border-blue-200 transition-all relative overflow-hidden">
                 <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50/50 rounded-full translate-x-1/2 -translate-y-1/2 group-hover:scale-150 transition-transform duration-700" />
                 
                 <div className="relative z-10">
                    <div className="flex justify-between items-start mb-6">
                       <div className="bg-blue-600 p-4 rounded-2xl text-white shadow-lg shadow-blue-600/20">
                          <Droplets size={24} />
                       </div>
                       <div className="text-right">
                          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Data</p>
                          <p className="text-lg font-black text-blue-900 italic">{date.toLocaleDateString('pt-PT')}</p>
                       </div>
                    </div>

                    <h4 className="text-2xl font-black text-blue-900 uppercase italic leading-tight mb-2 truncate">{customer?.name}</h4>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-8">{customer?.address}</p>

                    <div className="grid grid-cols-2 gap-4 mb-10">
                       <div className="bg-gray-50 p-4 rounded-2xl text-center">
                          <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest">pH</p>
                          <p className="text-xl font-black text-blue-600">{m.ph.toFixed(1)}</p>
                       </div>
                       <div className="bg-gray-50 p-4 rounded-2xl text-center">
                          <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest">Cloro</p>
                          <p className="text-xl font-black text-orange-500">{(m.cloroLivre || m.cloro || 0).toFixed(1)}</p>
                       </div>
                    </div>

                    <div className="flex items-center gap-3">
                       <button 
                        onClick={() => setViewingMeasurement(m)} 
                        className="flex-1 bg-blue-900 text-white py-5 px-8 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] shadow-xl shadow-blue-900/20 hover:bg-blue-800 transition-all flex items-center justify-center gap-2"
                       >
                          <Eye size={16} /> Ver Relatório
                       </button>
                       <button className="p-5 bg-gray-50 text-gray-400 rounded-2xl hover:bg-blue-50 hover:text-blue-600 transition-all">
                          <Share2 size={18} />
                       </button>
                    </div>
                 </div>
              </div>
            );
          })
        )}
      </div>

      {viewingMeasurement && (
        <div className="fixed inset-0 z-[150] bg-blue-950/90 backdrop-blur-xl flex items-center justify-center p-4 md:p-10 animate-in fade-in duration-500 overflow-y-auto">
           <div className="bg-white w-full max-w-5xl rounded-[64px] shadow-2xl p-10 relative animate-in zoom-in-95 duration-500">
              <div className="absolute top-10 right-10 flex items-center gap-4 z-20">
                 <button 
                  onClick={() => setShowSettings(!showSettings)}
                  className={`p-5 rounded-2xl shadow-xl transition-all flex items-center gap-2 text-[10px] font-black uppercase tracking-widest ${showSettings ? 'bg-blue-600 text-white' : 'bg-white text-gray-400 border'}`}
                 >
                    <Settings size={20} />
                    Configurar
                 </button>
                 <button 
                  onClick={handleExportPDF} 
                  disabled={isExporting}
                  className="bg-green-600 text-white p-5 rounded-2xl shadow-xl shadow-green-600/20 hover:bg-green-700 transition-all flex items-center gap-2 text-[10px] font-black uppercase tracking-widest"
                 >
                    {isExporting ? <Loader2 size={20} className="animate-spin" /> : <Download size={20} />}
                    {isExporting ? 'Exportando...' : 'PDF'}
                 </button>
                 <button 
                  onClick={() => { setViewingMeasurement(null); setShowSettings(false); }} 
                  className="p-5 bg-white text-gray-300 hover:text-red-500 rounded-2xl border transition-all shadow-sm"
                 >
                    <X size={28} />
                 </button>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                {showSettings && (
                  <div className="lg:col-span-3 space-y-8 animate-in slide-in-from-left duration-500">
                    <section className="bg-gray-50 p-6 rounded-[40px] border border-gray-100">
                      <h4 className="text-[10px] font-black text-blue-900 uppercase tracking-widest mb-6 flex items-center gap-2">
                        <Layout size={14} /> Disposição
                      </h4>
                      <div className="grid grid-cols-1 gap-3">
                        {(['classic', 'modern', 'compact'] as const).map(l => (
                          <button 
                            key={l}
                            onClick={() => setReportSettings(prev => ({ ...prev, layout: l }))}
                            className={`py-3 px-4 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${reportSettings.layout === l ? 'bg-blue-600 text-white shadow-lg' : 'bg-white text-gray-400 border'}`}
                          >
                            {l === 'classic' ? 'Clássico' : l === 'modern' ? 'Moderno' : 'Compacto'}
                          </button>
                        ))}
                      </div>
                    </section>

                    <section className="bg-gray-50 p-6 rounded-[40px] border border-gray-100">
                      <h4 className="text-[10px] font-black text-blue-900 uppercase tracking-widest mb-6 flex items-center gap-2">
                        <Upload size={14} /> Logotipo
                      </h4>
                      <label className="block w-full cursor-pointer">
                        <div className="border-2 border-dashed border-gray-200 rounded-2xl p-4 text-center hover:border-blue-400 transition-all">
                          <Upload size={20} className="mx-auto mb-2 text-gray-300" />
                          <p className="text-[8px] font-bold text-gray-400 uppercase">Carregar Logo</p>
                        </div>
                        <input type="file" className="hidden" accept="image/*" onChange={handleLogoUpload} />
                      </label>
                      {reportSettings.logo && (
                        <button 
                          onClick={() => setReportSettings(prev => ({ ...prev, logo: undefined }))}
                          className="w-full mt-3 text-[8px] font-black text-red-500 uppercase tracking-widest"
                        >
                          Remover Logo
                        </button>
                      )}
                    </section>

                    <section className="bg-gray-50 p-6 rounded-[40px] border border-gray-100">
                      <h4 className="text-[10px] font-black text-blue-900 uppercase tracking-widest mb-6 flex items-center gap-2">
                        <Palette size={14} /> Cor de Destaque
                      </h4>
                      <div className="grid grid-cols-4 gap-2">
                        {['#1e3a8a', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#111827'].map(c => (
                          <button 
                            key={c}
                            onClick={() => setReportSettings(prev => ({ ...prev, accentColor: c }))}
                            className={`w-8 h-8 rounded-full border-2 ${reportSettings.accentColor === c ? 'border-white ring-2 ring-blue-600' : 'border-transparent'}`}
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                    </section>

                    <section className="bg-gray-50 p-6 rounded-[40px] border border-gray-100 space-y-4">
                      <label className="flex items-center justify-between cursor-pointer">
                        <span className="text-[9px] font-black text-gray-500 uppercase">Equipamento</span>
                        <input 
                          type="checkbox" 
                          checked={reportSettings.showEquipment}
                          onChange={e => setReportSettings(prev => ({ ...prev, showEquipment: e.target.checked }))}
                          className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                      </label>
                      <label className="flex items-center justify-between cursor-pointer">
                        <span className="text-[9px] font-black text-gray-500 uppercase">Pagamento</span>
                        <input 
                          type="checkbox" 
                          checked={reportSettings.showPayment}
                          onChange={e => setReportSettings(prev => ({ ...prev, showPayment: e.target.checked }))}
                          className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                      </label>
                    </section>
                  </div>
                )}

                <div className={`${showSettings ? 'lg:col-span-9' : 'lg:col-span-12'} max-h-[80vh] overflow-y-auto custom-scrollbar pr-4`}>
                  <div ref={reportRef}>
                    <ReportContent m={viewingMeasurement} customers={customers} settings={reportSettings} customization={customization} />
                  </div>
                </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};
