
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Customer, Pool, Measurement, MeasurementTasks, TreatmentIntensity, ProductAdded, AppSettings } from '../types';
import { getAIAdvice } from '../services/geminiService';
import { 
  ClipboardList, 
  ChevronRight, 
  ChevronLeft, 
  Save, 
  Bot, 
  Loader2, 
  CheckCircle2, 
  Camera, 
  X, 
  Sparkles, 
  Waves, 
  Zap, 
  Droplets, 
  FlaskConical, 
  Settings, 
  ShieldCheck, 
  AlertTriangle, 
  FileCheck, 
  Check, 
  Flame, 
  Snowflake, 
  RefreshCw,
  Calendar,
  Clock,
  MapPin,
  Phone,
  User,
  Activity,
  Search,
  MessageSquareWarning,
  CreditCard,
  CalendarDays,
  Beaker,
  Package,
  Plus,
  Minus,
  MessageCircle,
  Truck,
  MessageSquareMore,
  UserPlus,
  Map as MapIcon,
  Video,
  Image as ImageIcon,
  Play,
  FolderOpen,
  Layers,
  Filter,
  Thermometer
} from 'lucide-react';

const COMPANY_PROFILE = {
  name: "Pedro Lúcio Piscinas",
  nif: "245 000 000",
  phone: "939 431 262",
  email: "pedroluciopiscinas@gmail.com",
  technician: "Pedro Lúcio",
  license: "LP-2024-001"
};

const formatCurrency = (val: number, decimals: number = 2) => {
  return new Intl.NumberFormat('en-US', { 
    minimumFractionDigits: decimals, 
    maximumFractionDigits: decimals 
  }).format(val) + '€';
};

const CHEMICAL_PRODUCTS = [
  { name: 'Redutor de pH (Líquido)', unit: 'L', step: 1 },
  { name: 'Redutor de pH (Sólido)', unit: 'g', step: 100 },
  { name: 'Elevador de pH (Sólido)', unit: 'g', step: 100 },
  { name: 'Incrementador de pH', unit: 'g', step: 100 },
  { name: 'Pastilhas de Cloro', unit: 'un', step: 1 },
  { name: 'Pastilhas 5 Ações', unit: 'un', step: 1 },
  { name: 'Cloro Choque', unit: 'g', step: 100 },
  { name: 'Bromo', unit: 'g', step: 100 },
  { name: 'Oxigénio Ativo', unit: 'ml', step: 50 },
  { name: 'Sal', unit: 'kg', step: 25 },
  { name: 'Antialgas', unit: 'ml', step: 50 },
  { name: 'Algicida Choque', unit: 'ml', step: 50 },
  { name: 'Floculante', unit: 'ml', step: 50 },
  { name: 'Clarificante', unit: 'ml', step: 50 },
  { name: 'Limpa Bordas', unit: 'ml', step: 50 },
  { name: 'Sequestrante Metais', unit: 'ml', step: 50 },
  { name: 'Estabilizador Cloro', unit: 'g', step: 100 },
  { name: 'Bicarbonato de Sódio', unit: 'g', step: 100 },
  { name: 'Areia Filtro', unit: 'kg', step: 25 },
  { name: 'Vidro Filtrante', unit: 'kg', step: 20 },
  { name: 'Bidão 25L pH-', unit: 'un', step: 1 },
  { name: 'Bidão 25L pH+', unit: 'un', step: 1 },
  { name: 'Bidão 25L Hipoclorito', unit: 'un', step: 1 }
];

const TASK_LABELS: Record<keyof MeasurementTasks, string> = {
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

const IDEAL_RANGES = {
  ph: { min: 7.2, max: 7.6, unit: '' },
  cloroLivre: { min: 1.0, max: 3.0, unit: 'ppm' },
  alcalinidade: { min: 80, max: 120, unit: 'ppm' },
  acidoCianurico: { min: 30, max: 50, unit: 'ppm' },
  durezaCalcica: { min: 200, max: 400, unit: 'ppm' },
  sal: { min: 4.0, max: 6.0, unit: 'g/L' },
};

const MONTHS = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

const InputField: React.FC<{ label: string, value: number, step: number, color: string, ideal?: { min: number, max: number, unit: string }, onChange: (v: number) => void }> = ({ label, value, step, color, ideal, onChange }) => {
  const isOutOfRange = ideal && (value < ideal.min || value > ideal.max);
  return (
    <div className="space-y-2 md:space-y-3">
      <div className="flex justify-between items-end px-1">
        <label className="block text-[8px] md:text-[9px] font-black text-gray-400 uppercase tracking-widest">{label}</label>
        {ideal && <span className={`text-[7px] md:text-[8px] font-black uppercase flex items-center gap-1 ${isOutOfRange ? 'text-orange-500' : 'text-green-500'}`}>{isOutOfRange && <AlertTriangle size={10} />} Ideal: {ideal.min}-{ideal.max}</span>}
      </div>
      <div className="flex items-center gap-2 md:gap-3">
        <button type="button" onClick={() => onChange(Math.max(0, parseFloat((value - step).toFixed(2))))} className="w-10 h-10 md:w-12 md:h-12 flex items-center justify-center rounded-lg md:rounded-xl bg-white border border-gray-100 text-gray-400 shadow-sm transition-colors hover:bg-gray-50">-</button>
        <div className={`flex-1 bg-white border px-3 md:px-4 py-2 md:py-3 rounded-xl md:rounded-2xl shadow-inner text-center font-mono font-black text-lg md:text-xl transition-colors ${isOutOfRange ? 'border-orange-200 bg-orange-50/30' : 'border-gray-100'}`}><span className={color}>{value}</span></div>
        <button type="button" onClick={() => onChange(parseFloat((value + step).toFixed(2)))} className="w-10 h-10 md:w-12 md:h-12 flex items-center justify-center rounded-lg md:rounded-xl bg-white border border-gray-100 text-gray-400 shadow-sm transition-colors hover:bg-gray-50">+</button>
      </div>
    </div>
  );
};

const TaskGrid = ({ title, icon, keys, tasks, setTasks }: { title: string, icon: React.ReactNode, keys: (keyof MeasurementTasks)[], tasks: MeasurementTasks, setTasks: React.Dispatch<React.SetStateAction<MeasurementTasks>> }) => (
  <div className="space-y-3 md:space-y-4">
    <h4 className="text-[8px] md:text-[10px] font-black text-blue-600 uppercase tracking-widest flex items-center gap-2 border-b border-blue-50 pb-2">
      {icon} {title}
    </h4>
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 md:gap-3">
      {keys.map(key => (
        <button 
          key={key} 
          onClick={() => setTasks(prev => ({...prev, [key]: !prev[key]}))} 
          className={`p-3 md:p-4 rounded-xl md:rounded-2xl border-2 transition-all text-center flex flex-col items-center justify-center gap-1.5 md:gap-2 ${tasks[key] ? 'bg-blue-600 border-blue-600 text-white shadow-md' : 'bg-white text-gray-400 border-gray-50'}`}
        >
          {key === 'aiOperationalAnalysis' && <Sparkles size={12} className={`md:w-3.5 md:h-3.5 ${tasks.aiOperationalAnalysis ? 'text-orange-300' : 'text-blue-300'}`} />}
          <span className="text-[8px] md:text-[10px] font-black uppercase tracking-tight">{TASK_LABELS[key]}</span>
        </button>
      ))}
    </div>
  </div>
);

interface Props {
  customers: Customer[];
  onAddCustomer: (c: Customer) => void;
  onSave: (m: Measurement) => void;
  onCancel: () => void;
  initialPoolId?: string;
}

export const ServiceRecorder: React.FC<Props> = ({ customers, onAddCustomer, onSave, onCancel, initialPoolId }) => {
  const [step, setStep] = useState(initialPoolId ? 2 : 1);
  const [selectedPoolId, setSelectedPoolId] = useState(initialPoolId || '');
  const [settings, setSettings] = useState<AppSettings | null>(null);
  
  useEffect(() => {
    const saved = localStorage.getItem('pool_app_settings');
    if (saved) setSettings(JSON.parse(saved));
  }, []);

  const customization = settings?.reportCustomization || {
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
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddingQuickCustomer, setIsAddingQuickCustomer] = useState(false);
  const [treatmentIntensity, setTreatmentIntensity] = useState<TreatmentIntensity>('rotina');
  const [isGalleryModalOpen, setIsGalleryModalOpen] = useState(false);
  
  const [quickCust, setQuickCust] = useState({
    name: '',
    phone: '',
    address: '',
    volume: 25
  });

  const [values, setValues] = useState({
    ph: 7.2,
    cloro: 2.0,
    cloroLivre: 1.5,
    alcalinidade: 100,
    acidoCianurico: 40,
    durezaCalcica: 250,
    fosfatos: 0,
    sal: 5.0,
    temperatura: 24,
    orp: 650,
    notes: '',
    malfunctions: '',
    observations: '',
    internalAlerts: ''
  });
  
  const [productsAdded, setProductsAdded] = useState<Record<string, number>>(
    CHEMICAL_PRODUCTS.reduce((acc, p) => ({ ...acc, [p.name]: 0 }), {})
  );

  const [paymentReceived, setPaymentReceived] = useState({
    active: false,
    amount: 0,
    referenceMonth: MONTHS[new Date().getMonth()]
  });

  const [tasks, setTasks] = useState<MeasurementTasks>({
    skimmer: false, waterLine: false, vacuum: false, surfaceSkimming: false, brushing: false, robotCleaning: false, pumpPreFilter: false,
    filterWash: false, filterRinse: false,
    chemicalAnalysis: true, waterLevelCheck: false, leakInspection: false, equipmentNoiseCheck: false,
    lightCheck: false, timerAdjustment: false, saltCellCleaning: false, coverOperation: false,
    phProbeCalibration: false, orpProbeCalibration: false,
    aiOperationalAnalysis: false
  });

  const [photos, setPhotos] = useState<string[]>([]);
  const [videos, setVideos] = useState<string[]>([]);
  const [aiAnalysis, setAiAnalysis] = useState('');
  const [loadingAI, setLoadingAI] = useState(false);
  
  const photoInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialPoolId) {
      setSelectedPoolId(initialPoolId);
    }
  }, [initialPoolId]);

  const selectedPool = customers.flatMap(c => c.pools).find(p => p.id === selectedPoolId);
  const selectedCustomer = customers.find(c => c.pools.some(p => p.id === selectedPoolId));

  const filteredPools = useMemo(() => {
    const all = customers.flatMap(c => c.pools.map(p => ({ customer: c, pool: p })));
    if (!searchTerm.trim()) return all;
    
    const search = searchTerm.toLowerCase();
    return all.filter(item => 
      item.customer.name.toLowerCase().includes(search) || 
      item.pool.name.toLowerCase().includes(search)
    );
  }, [customers, searchTerm]);

  const handleCreateQuickCustomer = () => {
    if (!quickCust.name || !quickCust.phone) {
      alert("Por favor, preencha o Nome e Telemóvel do novo cliente.");
      return;
    }

    const poolId = `p-${Date.now()}`;
    const newCust: Customer = {
      id: `c-${Date.now()}`,
      name: quickCust.name,
      phone: quickCust.phone,
      address: quickCust.address || 'Porto, Portugal',
      nif: '',
      email: '',
      customerType: 'manutenção',
      maintenanceFrequency: 'semanal',
      maintenanceDay: new Date().getDay() || 7,
      maintenanceStartDate: new Date().toISOString().split('T')[0],
      monthlyFee: 0,
      billingDay: 1,
      paymentStatus: 'pendente',
      pools: [{
        id: poolId,
        name: 'Piscina Principal',
        volume: quickCust.volume * 1000,
        type: 'fibra',
        installation: 'encastrada',
        equipment: {
          treatmentType: 'Cloro',
          electrolysisBrand: '', electrolysisModel: '', phDoserBrand: '', phDoserModel: '', 
          chlorineDoserBrand: '', chlorineDoserModel: '', 
          pumpBrand: '', pumpModel: '', filterBrand: '', filterModel: '',
          otherTreatment: '',
          heatPumpBrand: '', heatPumpModel: '', electricResistanceBrand: '', electricResistanceModel: '', otherHeating: ''
        }
      }]
    };

    onAddCustomer(newCust);
    setSelectedPoolId(poolId);
    setIsAddingQuickCustomer(false);
    setStep(2);
  };

  const handleMediaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const isVideo = file.type.startsWith('video/');
      const reader = new FileReader();
      reader.onloadend = () => {
        if (isVideo) {
          setVideos(prev => [...prev, reader.result as string]);
        } else {
          setPhotos(prev => [...prev, reader.result as string]);
        }
      };
      reader.readAsDataURL(file);
    }
    e.target.value = '';
  };

  const removePhoto = (index: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const removeVideo = (index: number) => {
    setVideos(prev => prev.filter((_, i) => i !== index));
  };

  const handleAIAnalysis = async () => {
    if (!selectedPool) return;
    setLoadingAI(true);
    setTasks(prev => ({ ...prev, aiOperationalAnalysis: true }));
    
    const advice = await getAIAdvice(selectedPool, {
      ...values,
      id: '',
      poolId: selectedPoolId,
      date: new Date().toISOString(),
      treatmentIntensity,
      isCompleted: true,
      photos,
      videos,
      tasks: { ...tasks, aiOperationalAnalysis: true }
    });
    setAiAnalysis(advice || '');
    setLoadingAI(false);
  };

  const updateProductQuantity = (name: string, delta: number) => {
    setProductsAdded(prev => ({
      ...prev,
      [name]: Math.max(0, parseFloat((prev[name] + delta).toFixed(2)))
    }));
  };

  const saveMeasurement = () => {
    const formattedProducts: ProductAdded[] = CHEMICAL_PRODUCTS
      .filter(p => productsAdded[p.name] > 0)
      .map(p => ({
        name: p.name,
        quantity: productsAdded[p.name],
        unit: p.unit
      }));

    const measurement: Measurement = {
      id: Date.now().toString(),
      poolId: selectedPoolId,
      date: new Date().toISOString(),
      treatmentIntensity,
      ...values,
      paymentInfo: paymentReceived.active ? {
        amount: paymentReceived.amount,
        referenceMonth: paymentReceived.referenceMonth
      } : undefined,
      productsAdded: formattedProducts,
      tasks,
      aiRecommendation: aiAnalysis,
      isCompleted: true,
      photos,
      videos
    };
    onSave(measurement);
  };

  const handleShareWhatsApp = () => {
    if (!selectedCustomer) return;

    const formattedProducts: ProductAdded[] = CHEMICAL_PRODUCTS
      .filter(p => productsAdded[p.name] > 0)
      .map(p => ({
        name: p.name,
        quantity: productsAdded[p.name],
        unit: p.unit
      }));

    const dateStr = new Date().toLocaleDateString('pt-PT');
    const productsStr = formattedProducts.length 
      ? formattedProducts.map(p => `- ${p.name}: ${p.quantity}${p.unit}`).join('\n')
      : 'Nenhum produto adicionado.';

    const message = `*Relatório de Manutenção: ${customization.companyName}*\n\n` +
      `Olá ${selectedCustomer.name}, a manutenção da sua piscina foi concluída hoje (${dateStr}).\n\n` +
      `*Estado Químico:*\n` +
      `- pH: ${values.ph}\n` +
      `- Cloro: ${values.cloroLivre} ppm\n\n` +
      `*Consumíveis Aplicados:*\n${productsStr}\n\n` +
      (values.malfunctions ? `*Atenção:* ${values.malfunctions}\n\n` : '') +
      (values.observations ? `*Sugestão Técnica:* ${values.observations}\n\n` : '') +
      `Obrigado pela preferência!`;

    window.open(`https://wa.me/${selectedCustomer.phone.replace(/\s+/g, '')}?text=${encodeURIComponent(message)}`, '_blank');
  };

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-[32px] md:rounded-[48px] shadow-2xl overflow-hidden border border-gray-100 mb-20 animate-in zoom-in-95 duration-500">
      <header className="bg-blue-600 p-6 md:p-10 text-white flex justify-between items-center relative overflow-hidden">
        <div className="absolute top-0 right-0 opacity-10 -translate-y-1/2 translate-x-1/2">
           <Waves size={150} className="md:w-[300px] md:h-[300px]" />
        </div>
        <div className="relative z-10 flex items-center gap-4 md:gap-6">
          <div className="bg-white/20 p-3 md:p-4 rounded-xl md:rounded-[24px] backdrop-blur-md">
            <ClipboardList size={24} className="md:w-8 md:h-8" />
          </div>
          <div>
            <h2 className="font-black text-xl md:text-3xl tracking-tight uppercase italic">Intervenção Técnica</h2>
            <p className="text-blue-100 font-bold uppercase text-[8px] md:text-[10px] tracking-widest">Protocolo de Manutenção</p>
          </div>
        </div>
        <div className="relative z-10 text-right">
          <div className="bg-black/10 px-4 md:px-6 py-1.5 md:py-2 rounded-full border border-white/20 text-[8px] md:text-xs font-black uppercase tracking-widest">Fase {step} / 4</div>
        </div>
      </header>

      <div className="p-6 md:p-14">
        {step === 1 && (
          <div className="space-y-8 md:space-y-10">
            <div className="space-y-3 md:space-y-4">
               <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <h3 className="text-xl md:text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2 md:gap-3 italic uppercase"><CheckCircle2 className="text-blue-600 md:w-6 md:h-6" size={20} /> Ativo em Serviço</h3>
                  {!initialPoolId && (
                    <button 
                      onClick={() => setIsAddingQuickCustomer(!isAddingQuickCustomer)}
                      className={`flex items-center gap-2 px-4 md:px-6 py-2 md:py-3 rounded-xl md:rounded-2xl text-[8px] md:text-[10px] font-black uppercase transition-all ${isAddingQuickCustomer ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white shadow-sm'}`}
                    >
                       {isAddingQuickCustomer ? <X size={14} /> : <UserPlus size={14} />}
                       {isAddingQuickCustomer ? 'Cancelar Cadastro' : 'Novo Cliente Rápido'}
                    </button>
                  )}
               </div>
               
               {isAddingQuickCustomer ? (
                 <div className="p-6 md:p-8 bg-blue-50/50 border-2 border-dashed border-blue-200 rounded-[24px] md:rounded-[32px] space-y-4 md:space-y-6 animate-in slide-in-from-top-4 duration-500">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                       <div className="space-y-1.5 md:space-y-2">
                          <label className="text-[8px] md:text-[9px] font-black text-blue-600 uppercase ml-2">Nome Completo</label>
                          <input 
                            type="text" 
                            className="w-full p-4 rounded-2xl bg-white border border-transparent focus:border-blue-500 outline-none text-sm font-bold shadow-sm"
                            placeholder="Ex: Manuel Antunes"
                            value={quickCust.name}
                            onChange={e => setQuickCust({...quickCust, name: e.target.value})}
                          />
                       </div>
                       <div className="space-y-2">
                          <label className="text-[9px] font-black text-blue-600 uppercase ml-2">Telemóvel (WhatsApp)</label>
                          <input 
                            type="text" 
                            className="w-full p-4 rounded-2xl bg-white border border-transparent focus:border-blue-500 outline-none text-sm font-bold shadow-sm"
                            placeholder="Ex: 910 000 000"
                            value={quickCust.phone}
                            onChange={e => setQuickCust({...quickCust, phone: e.target.value})}
                          />
                       </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       <div className="space-y-2">
                          <label className="text-[9px] font-black text-blue-600 uppercase ml-2">Morada do Serviço</label>
                          <input 
                            type="text" 
                            className="w-full p-4 rounded-2xl bg-white border border-transparent focus:border-blue-500 outline-none text-sm font-bold shadow-sm"
                            placeholder="Ex: Rua das Flores, 12, Porto"
                            value={quickCust.address}
                            onChange={e => setQuickCust({...quickCust, address: e.target.value})}
                          />
                       </div>
                       <div className="space-y-2">
                          <label className="text-[9px] font-black text-blue-600 uppercase ml-2">Volume Piscina (m³)</label>
                          <input 
                            type="number" 
                            className="w-full p-4 rounded-2xl bg-white border border-transparent focus:border-blue-500 outline-none text-sm font-black text-blue-600 shadow-sm"
                            value={quickCust.volume}
                            onChange={e => setQuickCust({...quickCust, volume: parseFloat(e.target.value) || 0})}
                          />
                       </div>
                    </div>
                    <button 
                      onClick={handleCreateQuickCustomer}
                      className="w-full bg-blue-600 text-white py-5 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl shadow-blue-600/20 flex items-center justify-center gap-3 hover:bg-blue-700 transition-all"
                    >
                       Confirmar e Avançar <ChevronRight size={18} />
                    </button>
                 </div>
               ) : (
                 <>
                    {initialPoolId && selectedCustomer ? (
                      <div className="p-6 md:p-8 bg-blue-50 border-2 border-blue-600 rounded-[24px] md:rounded-[32px] shadow-inner relative overflow-hidden group">
                         <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:scale-125 transition-transform">
                            <Waves size={80} className="md:w-[100px] md:h-[100px]" />
                         </div>
                         <p className="text-[8px] md:text-[10px] font-black text-blue-600 uppercase tracking-[0.2em] mb-1 md:mb-2">Cliente Selecionado na Agenda</p>
                         <h4 className="text-2xl md:text-3xl font-black text-gray-900 uppercase italic leading-none">{selectedCustomer.name}</h4>
                         <p className="text-[10px] md:text-xs font-bold text-gray-400 mt-1 md:mt-2 uppercase flex items-center gap-1.5 md:gap-2"><Droplets size={12} className="md:w-3.5 md:h-3.5 text-cyan-400" /> {selectedPool?.name} • {(selectedPool?.volume || 0)/1000} m³</p>
                         
                         {(selectedPool?.equipment?.electrolysisBrand || selectedPool?.equipment?.phDoserBrand || selectedPool?.equipment?.chlorineDoserBrand || selectedPool?.equipment?.pumpBrand || selectedPool?.equipment?.filterBrand || selectedPool?.equipment?.heatPumpBrand) && (
                           <div className="mt-4 flex flex-wrap gap-2">
                             {selectedPool.equipment.electrolysisBrand && (
                               <span className="bg-white/50 px-2 py-1 rounded-lg text-[7px] font-black uppercase text-blue-600 flex items-center gap-1 border border-blue-100">
                                 <Zap size={10} /> {selectedPool.equipment.electrolysisBrand}
                               </span>
                             )}
                             {selectedPool.equipment.phDoserBrand && (
                               <span className="bg-white/50 px-2 py-1 rounded-lg text-[7px] font-black uppercase text-orange-600 flex items-center gap-1 border border-orange-100">
                                 <Droplets size={10} /> pH: {selectedPool.equipment.phDoserBrand}
                               </span>
                             )}
                             {selectedPool.equipment.chlorineDoserBrand && (
                               <span className="bg-white/50 px-2 py-1 rounded-lg text-[7px] font-black uppercase text-red-600 flex items-center gap-1 border border-red-100">
                                 <Droplets size={10} /> Cl: {selectedPool.equipment.chlorineDoserBrand}
                               </span>
                             )}
                             {selectedPool.equipment.pumpBrand && (
                               <span className="bg-white/50 px-2 py-1 rounded-lg text-[7px] font-black uppercase text-gray-600 flex items-center gap-1 border border-gray-100">
                                 <Settings size={10} /> {selectedPool.equipment.pumpBrand}
                               </span>
                             )}
                             {selectedPool.equipment.filterBrand && (
                               <span className="bg-white/50 px-2 py-1 rounded-lg text-[7px] font-black uppercase text-blue-400 flex items-center gap-1 border border-blue-100">
                                 <Filter size={10} /> {selectedPool.equipment.filterBrand}
                               </span>
                             )}
                             {selectedPool.equipment.heatPumpBrand && (
                               <span className="bg-white/50 px-2 py-1 rounded-lg text-[7px] font-black uppercase text-orange-500 flex items-center gap-1 border border-orange-100">
                                 <Thermometer size={10} /> {selectedPool.equipment.heatPumpBrand}
                               </span>
                             )}
                           </div>
                         )}
                      </div>
                    ) : (
                      <div className="space-y-4 md:space-y-6">
                        <div className="relative group">
                          <Search className="absolute left-4 md:left-5 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-blue-500 transition-colors md:w-5 md:h-5" size={18} />
                          <input 
                            type="text" 
                            placeholder="Pesquisar cliente ou piscina..." 
                            className="w-full pl-12 md:pl-14 pr-4 md:pr-6 py-3.5 md:py-5 rounded-xl md:rounded-[24px] border-2 border-gray-50 bg-gray-50/50 focus:bg-white focus:border-blue-500 outline-none text-xs md:text-sm font-bold shadow-inner transition-all"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                          />
                        </div>
                        
                        <div className="space-y-2 md:space-y-3 max-h-[250px] md:max-h-[350px] overflow-y-auto pr-1 md:pr-2 custom-scrollbar">
                           {filteredPools.map(({ customer, pool }) => (
                             <button key={pool.id} onClick={() => setSelectedPoolId(pool.id)} className={`w-full flex items-center justify-between p-4 md:p-6 rounded-xl md:rounded-[24px] border-2 transition-all ${selectedPoolId === pool.id ? 'border-blue-600 bg-blue-50 shadow-md' : 'border-gray-50 bg-gray-50/50 hover:bg-white'}`}>
                               <div className="text-left">
                                 <p className="text-[10px] md:text-xs font-black text-gray-400 uppercase tracking-widest mb-0.5 md:mb-1">{customer.name}</p>
                                 <p className="text-base md:text-lg font-black italic">{pool.name}</p>
                               </div>
                               <div className={`w-8 h-8 md:w-10 md:h-10 rounded-lg md:rounded-xl flex items-center justify-center transition-all ${selectedPoolId === pool.id ? 'bg-blue-600 text-white scale-110' : 'bg-gray-200 text-transparent'}`}><Check size={16} className="md:w-5 md:h-5" /></div>
                             </button>
                           ))}
                        </div>
                      </div>
                    )}
                 </>
               )}
            </div>

            <div className="space-y-4">
               <h3 className="text-xl font-black text-gray-900 tracking-tight flex items-center gap-3 italic uppercase"><Settings className="text-orange-500" /> Tipo de Serviço</h3>
               <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { id: 'rotina', label: 'Rotina', icon: <RefreshCw size={18} />, color: 'blue' },
                    { id: 'choque', label: 'Choque', icon: <Flame size={18} />, color: 'red' },
                    { id: 'recuperação', label: 'Recuperar', icon: <Zap size={18} />, color: 'green' },
                    { id: 'invernagem', label: 'Inverno', icon: <Snowflake size={18} />, color: 'indigo' },
                  ].map(t => (
                    <button key={t.id} onClick={() => setTreatmentIntensity(t.id as TreatmentIntensity)} className={`flex flex-col items-center gap-3 p-5 rounded-[24px] border-2 transition-all ${treatmentIntensity === t.id ? `border-${t.color}-600 bg-${t.color}-50 text-${t.color}-700 shadow-lg` : 'border-gray-50 text-gray-400 bg-gray-50'}`}>
                       {t.icon}
                       <span className="text-[10px] font-black uppercase">{t.label}</span>
                    </button>
                  ))}
               </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-8 md:space-y-10 animate-in fade-in duration-500">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
               <h3 className="text-xl md:text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2 md:gap-3 italic uppercase"><Camera className="text-blue-600 md:w-6 md:h-6" size={20} /> Evidências Multimédia</h3>
               <button 
                  onClick={() => setIsGalleryModalOpen(true)}
                  className="bg-blue-50 text-blue-600 px-4 md:px-6 py-2 rounded-xl md:rounded-2xl text-[8px] md:text-[9px] font-black uppercase tracking-widest border border-blue-100 flex items-center gap-1.5 md:gap-2 shadow-sm hover:bg-blue-600 hover:text-white transition-all"
                >
                  <Layers size={12} className="md:w-3.5 md:h-3.5" /> Pasta do Cliente
               </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
               <button 
                onClick={() => photoInputRef.current?.click()}
                className="flex items-center justify-center gap-3 md:gap-4 p-4 md:p-6 bg-white border-2 border-blue-100 rounded-2xl md:rounded-[32px] text-blue-600 hover:bg-blue-600 hover:text-white transition-all shadow-sm group"
               >
                  <div className="bg-blue-50 p-2.5 md:p-3 rounded-xl md:rounded-2xl group-hover:bg-white/20 transition-colors"><Camera size={20} className="md:w-6 md:h-6" /></div>
                  <span className="font-black text-[8px] md:text-[10px] uppercase tracking-widest">Tirar Foto</span>
               </button>
               <button 
                onClick={() => videoInputRef.current?.click()}
                className="flex items-center justify-center gap-3 md:gap-4 p-4 md:p-6 bg-white border-2 border-orange-100 rounded-2xl md:rounded-[32px] text-orange-600 hover:bg-orange-500 hover:text-white transition-all shadow-sm group"
               >
                  <div className="bg-orange-50 p-2.5 md:p-3 rounded-xl md:rounded-2xl group-hover:bg-white/20 transition-colors"><Video size={20} className="md:w-6 md:h-6" /></div>
                  <span className="font-black text-[8px] md:text-[10px] uppercase tracking-widest">Gravar Vídeo</span>
               </button>
               <button 
                onClick={() => galleryInputRef.current?.click()}
                className="flex items-center justify-center gap-3 md:gap-4 p-4 md:p-6 bg-white border-2 border-gray-100 rounded-2xl md:rounded-[32px] text-gray-500 hover:bg-gray-800 hover:text-white transition-all shadow-sm group"
               >
                  <div className="bg-gray-50 p-2.5 md:p-3 rounded-xl md:rounded-2xl group-hover:bg-white/20 transition-colors"><ImageIcon size={20} className="md:w-6 md:h-6" /></div>
                  <span className="font-black text-[8px] md:text-[10px] uppercase tracking-widest">Galeria</span>
               </button>
            </div>

            <input type="file" accept="image/*" capture="environment" hidden ref={photoInputRef} onChange={handleMediaUpload} />
            <input type="file" accept="video/*" capture="environment" hidden ref={videoInputRef} onChange={handleMediaUpload} />
            <input type="file" accept="image/*,video/*" hidden ref={galleryInputRef} onChange={handleMediaUpload} />

            {(photos.length > 0 || videos.length > 0) ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 pt-4">
                {photos.map((photo, i) => (
                  <div key={`p-${i}`} className="relative aspect-square rounded-[32px] overflow-hidden group shadow-lg border-2 border-white">
                    <img src={photo} className="w-full h-full object-cover" alt="Evidência" />
                    <button onClick={() => removePhoto(i)} className="absolute top-4 right-4 bg-red-500/80 backdrop-blur-md text-white p-2 rounded-xl hover:bg-red-600 transition-all opacity-0 group-hover:opacity-100"><X size={16} /></button>
                    <div className="absolute bottom-4 left-4 bg-blue-600/80 backdrop-blur-md p-1.5 rounded-lg text-white"><ImageIcon size={12} /></div>
                  </div>
                ))}
                {videos.map((video, i) => (
                  <div key={`v-${i}`} className="relative aspect-square rounded-[32px] overflow-hidden group shadow-lg border-2 border-white bg-black/10">
                    <video src={video} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/20 pointer-events-none">
                       <Play size={32} fill="white" className="text-white opacity-80" />
                    </div>
                    <button onClick={() => removeVideo(i)} className="absolute top-4 right-4 bg-red-500/80 backdrop-blur-md text-white p-2 rounded-xl hover:bg-red-600 transition-all opacity-0 group-hover:opacity-100"><X size={16} /></button>
                    <div className="absolute bottom-4 left-4 bg-orange-500/80 backdrop-blur-md p-1.5 rounded-lg text-white"><Video size={12} /></div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-24 text-center bg-gray-50 rounded-[48px] border-4 border-dashed border-gray-100 flex flex-col items-center opacity-40">
                 <Camera size={64} className="text-gray-200 mb-4" />
                 <p className="text-sm font-black uppercase tracking-widest italic">Nenhuma evidência capturada ainda</p>
              </div>
            )}
          </div>
        )}

        {isGalleryModalOpen && selectedCustomer && (
          <div className="fixed inset-0 z-[150] bg-blue-950/90 backdrop-blur-xl flex items-center justify-center p-6 animate-in fade-in duration-500">
             <div className="bg-white w-full max-w-4xl h-[80vh] rounded-[56px] shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95">
                <header className="p-10 bg-gray-50 border-b flex justify-between items-center">
                   <div className="flex items-center gap-4">
                      <div className="bg-blue-600 p-3 rounded-2xl text-white shadow-lg"><Layers size={24} /></div>
                      <div>
                        <h3 className="text-2xl font-black text-blue-900 uppercase italic leading-none">Arquivo Visual</h3>
                        <p className="text-[10px] font-black text-orange-500 uppercase tracking-widest mt-1">{selectedCustomer.name}</p>
                      </div>
                   </div>
                   <button onClick={() => setIsGalleryModalOpen(false)} className="p-4 bg-white text-gray-300 hover:text-red-500 rounded-2xl border transition-all"><X size={24}/></button>
                </header>
                <div className="flex-1 overflow-y-auto p-10 custom-scrollbar bg-white">
                   <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                      <p className="col-span-full text-center py-20 text-gray-300 italic font-bold">A carregar registos anteriores da base de dados...</p>
                   </div>
                </div>
                <footer className="p-8 bg-blue-900 text-white text-center">
                   <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Pressione ESC para fechar a consulta</p>
                </footer>
             </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-12">
            <div className="flex justify-between items-end">
               <h3 className="text-2xl font-black text-gray-900 tracking-tight flex items-center gap-3 italic uppercase"><FlaskConical className="text-blue-600" /> Diagnóstico Analítico</h3>
               <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest italic">{selectedCustomer?.name}</p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
               <InputField label="pH" value={values.ph} step={0.1} color="text-orange-600" ideal={IDEAL_RANGES.ph} onChange={v => setValues({...values, ph: v})} />
               <InputField label="Cloro Livre (ppm)" value={values.cloroLivre} step={0.1} color="text-blue-600" ideal={IDEAL_RANGES.cloroLivre} onChange={v => setValues({...values, cloroLivre: v})} />
               <InputField label="Alcalinidade (ppm)" value={values.alcalinidade} step={5} color="text-teal-600" ideal={IDEAL_RANGES.alcalinidade} onChange={v => setValues({...values, alcalinidade: v})} />
               <InputField label="Cianúrico (ppm)" value={values.acidoCianurico} step={5} color="text-indigo-600" ideal={IDEAL_RANGES.acidoCianurico} onChange={v => setValues({...values, acidoCianurico: v})} />
            </div>

            <div className="space-y-10 pt-10 border-t">
               <h3 className="text-xl font-black text-gray-900 italic uppercase flex items-center gap-2"><Package className="text-orange-500" /> Consumíveis e Químicos Adicionados</h3>
               <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {CHEMICAL_PRODUCTS.map(product => (
                    <div key={product.name} className="bg-gray-50 p-4 rounded-[24px] border border-gray-100 flex flex-col justify-between gap-3 shadow-sm hover:border-blue-200 transition-all">
                       <div className="flex justify-between items-start">
                          <p className="text-[9px] font-black text-gray-500 uppercase tracking-wider leading-tight">{product.name}</p>
                          <span className="text-[8px] font-bold text-blue-500 px-2 py-0.5 bg-blue-50 rounded-lg">{product.unit}</span>
                       </div>
                       <div className="flex items-center justify-between gap-1">
                          <button 
                            type="button"
                            onClick={() => updateProductQuantity(product.name, -product.step)} 
                            className="w-10 h-10 rounded-xl bg-white border border-gray-200 flex items-center justify-center text-gray-400 hover:text-red-500 transition-colors shadow-sm"
                          >
                            <Minus size={16} />
                          </button>
                          <div className="flex-1 text-center min-w-[50px]">
                             <input 
                              type="number" 
                              className={`w-full bg-transparent text-center font-black italic outline-none ${productsAdded[product.name] > 0 ? 'text-blue-600' : 'text-gray-300'}`}
                              value={productsAdded[product.name]}
                              onChange={(e) => updateProductQuantity(product.name, (parseFloat(e.target.value) || 0) - productsAdded[product.name])}
                             />
                          </div>
                          <button 
                            type="button"
                            onClick={() => updateProductQuantity(product.name, product.step)} 
                            className="w-10 h-10 rounded-xl bg-white border border-gray-200 flex items-center justify-center text-gray-400 hover:text-green-500 transition-colors shadow-sm"
                          >
                            <Plus size={16} />
                          </button>
                       </div>
                    </div>
                  ))}
               </div>
            </div>

            <div className="space-y-10 pt-10 border-t">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                     <h3 className="text-xl font-black text-gray-900 italic uppercase flex items-center gap-2"><MessageSquareWarning size={24} className="text-red-500" /> Avarias Detetadas</h3>
                     <div className="relative">
                        <textarea 
                          placeholder="Ex: Bomba com ruído, fuga no filtro..." 
                          className="w-full p-6 rounded-[32px] bg-gray-50 border-2 border-gray-100 focus:bg-white focus:border-red-400 outline-none text-sm font-bold min-h-[120px] shadow-inner transition-all italic"
                          value={values.malfunctions}
                          onChange={e => setValues({...values, malfunctions: e.target.value})}
                        />
                        <AlertTriangle className="absolute right-6 bottom-6 text-red-200 pointer-events-none" size={24} />
                     </div>
                  </div>
                  
                  <div className="space-y-4">
                     <h3 className="text-xl font-black text-blue-600 italic uppercase flex items-center gap-2"><MessageSquareMore size={24} className="text-blue-500" /> Observações e Sugestões</h3>
                     <div className="relative">
                        <textarea 
                          placeholder="Conselhos ao cliente: Ex: Recomendo trocar areia do filtro na próxima época..." 
                          className="w-full p-6 rounded-[32px] bg-blue-50/30 border-2 border-blue-100 focus:bg-white focus:border-blue-400 outline-none text-sm font-bold min-h-[120px] shadow-inner transition-all italic"
                          value={values.observations}
                          onChange={e => setValues({...values, observations: e.target.value})}
                        />
                        <Sparkles className="absolute right-6 bottom-6 text-blue-200 pointer-events-none" size={24} />
                     </div>
                  </div>
               </div>
               
               <div className="space-y-4 pt-4">
                  <h3 className="text-xl font-black text-orange-600 italic uppercase flex items-center gap-2"><Truck size={24} className="text-orange-500" /> Alertas Logísticos (Privado)</h3>
                  <div className="relative">
                     <textarea 
                       placeholder="Notas apenas para si: Ex: Levar 3 sacos de sal na próxima visita..." 
                       className="w-full p-6 rounded-[32px] bg-orange-50/30 border-2 border-orange-100 focus:bg-white focus:border-orange-400 outline-none text-sm font-black shadow-inner transition-all italic"
                       value={values.internalAlerts}
                       onChange={e => setValues({...values, internalAlerts: e.target.value})}
                     />
                     <div className="absolute right-6 top-6 bg-orange-100 text-orange-600 px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest">Apenas Técnico</div>
                  </div>
               </div>
            </div>

            <div className="space-y-10 pt-10 border-t">
               <h3 className="text-xl font-black text-gray-900 italic uppercase flex items-center gap-2"><Activity size={24} className="text-blue-400" /> Protocolo de Ações</h3>
               <TaskGrid title="Limpeza e Higiene" icon={<Droplets size={14} />} keys={['skimmer', 'waterLine', 'vacuum', 'surfaceSkimming', 'brushing', 'robotCleaning', 'pumpPreFilter', 'filterWash', 'filterRinse']} tasks={tasks} setTasks={setTasks} />
               <TaskGrid title="Técnico e Sistemas" icon={<Settings size={14} />} keys={['chemicalAnalysis', 'waterLevelCheck', 'leakInspection', 'equipmentNoiseCheck', 'lightCheck', 'timerAdjustment', 'saltCellCleaning', 'coverOperation', 'phProbeCalibration', 'orpProbeCalibration']} tasks={tasks} setTasks={setTasks} />
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6 md:space-y-8 animate-in fade-in duration-700">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-6">
              <div>
                <h3 className="text-xl md:text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2 md:gap-3 italic uppercase"><FileCheck className="text-blue-600 md:w-6 md:h-6" size={20} /> Validar Documento</h3>
                <p className="text-[10px] md:text-xs font-bold text-gray-400 mt-1 uppercase">Opção opcional: Gere uma análise inteligente para o relatório.</p>
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <button onClick={handleShareWhatsApp} className="w-full sm:w-auto px-4 md:px-6 py-3 md:py-4 rounded-xl md:rounded-2xl font-black flex items-center justify-center gap-2 md:gap-3 bg-green-500 hover:bg-green-600 text-white shadow-xl transition-all text-[10px] md:text-xs uppercase italic">
                  <MessageCircle size={18} className="md:w-5 md:h-5" /> Partilhar Visita
                </button>
                <button onClick={handleAIAnalysis} disabled={loadingAI} className={`w-full sm:w-auto px-4 md:px-6 py-3 md:py-4 rounded-xl md:rounded-2xl font-black flex items-center justify-center gap-2 md:gap-3 shadow-xl transition-all text-[10px] md:text-xs uppercase italic ${aiAnalysis ? 'bg-orange-500 hover:bg-orange-600 text-white' : 'bg-blue-600 hover:bg-blue-700 text-white'}`}>
                  {loadingAI ? <Loader2 size={18} className="md:w-5 md:h-5 animate-spin" /> : <Sparkles size={18} className="md:w-5 md:h-5" />} 
                  {aiAnalysis ? 'Regerar Análise IA' : 'Análise IA'}
                </button>
              </div>
            </div>

            <div className="bg-white p-6 md:p-8 rounded-[24px] md:rounded-[40px] border-2 border-green-50 shadow-sm space-y-4 md:space-y-6">
               <div className="flex items-center justify-between">
                  <h3 className="text-lg md:text-xl font-black text-gray-900 italic uppercase flex items-center gap-2 md:gap-3"><CreditCard className="text-green-600 md:w-6 md:h-6" size={18} /> Pagamento Recebido</h3>
                  <button 
                    onClick={() => setPaymentReceived({...paymentReceived, active: !paymentReceived.active})}
                    className={`w-12 md:w-14 h-6 md:h-8 rounded-full transition-all relative ${paymentReceived.active ? 'bg-green-600' : 'bg-gray-200'}`}
                  >
                    <div className={`absolute top-1 w-4 md:w-6 h-4 md:h-6 bg-white rounded-full transition-all ${paymentReceived.active ? 'left-7 md:left-7' : 'left-1'}`} />
                  </button>
               </div>
               
               {paymentReceived.active && (
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in slide-in-from-top-4">
                    <div className="space-y-2">
                       <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-2">Montante Recebido (€)</label>
                       <input 
                         type="number" 
                         className="w-full p-4 rounded-2xl bg-gray-50 border-2 border-transparent focus:border-green-400 outline-none font-black text-xl text-green-700"
                         value={paymentReceived.amount}
                         onChange={e => setPaymentReceived({...paymentReceived, amount: parseFloat(e.target.value) || 0})}
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-2">Referente ao Mês</label>
                       <select 
                          className="w-full p-4 rounded-2xl bg-gray-50 border-2 border-transparent focus:border-green-400 outline-none font-black text-sm text-gray-700 appearance-none"
                          value={paymentReceived.referenceMonth}
                          onChange={e => setPaymentReceived({...paymentReceived, referenceMonth: e.target.value})}
                        >
                           {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
                        </select>
                    </div>
                 </div>
               )}
            </div>

            <div className="bg-gray-100 p-6 md:p-10 rounded-[48px] border-4 border-white shadow-inner max-h-[600px] overflow-y-auto custom-scrollbar">
               <div 
                  className={`bg-white shadow-2xl mx-auto w-full max-w-[600px] border border-gray-100 min-h-[800px] flex flex-col ${customization.layout === 'modern' ? 'rounded-[48px] p-12' : customization.layout === 'minimal' ? 'rounded-none p-8' : 'rounded-sm p-10'}`}
                  style={{ 
                    fontFamily: (customization.layout === 'standard' || !customization.layout) ? 'serif' : 'sans-serif',
                    borderColor: customization.layout === 'minimal' ? '#e5e7eb' : 'transparent'
                  }}
                >
                  <header 
                    className={`flex justify-between ${customization.layout === 'minimal' ? 'border-b pb-6' : 'border-b-2 pb-8'} mb-10`}
                    style={{ borderColor: customization.layout === 'minimal' ? '#f3f4f6' : customization.primaryColor }}
                  >
                    <div className="flex items-center gap-4">
                      {customization.logo ? (
                        <img src={customization.logo} alt="Logo" className={`${customization.layout === 'modern' ? 'w-16 h-16' : 'w-12 h-12'} object-contain`} />
                      ) : (
                        <div className="bg-blue-600 p-2 rounded-xl text-white" style={{ backgroundColor: customization.primaryColor }}><Waves size={24} /></div>
                      )}
                      <div>
                        <h1 className={`${customization.layout === 'modern' ? 'text-2xl' : 'text-xl'} font-black uppercase italic leading-none`} style={{ color: customization.primaryColor }}>{customization.companyName}</h1>
                      </div>
                    </div>
                    <div className="text-right">
                       <p className="text-[9px] font-bold text-gray-500 mt-1 flex items-center gap-1 justify-end"><Calendar size={10}/> {new Date().toLocaleDateString('pt-PT')}</p>
                    </div>
                  </header>

                  <div className="grid grid-cols-2 gap-4 mb-8">
                     <div className="bg-blue-50/50 p-6 rounded-3xl border border-blue-100">
                        <p className="text-[8px] font-black text-blue-800 uppercase mb-2 tracking-widest border-b border-blue-100 pb-1">Identificação Cliente</p>
                        <p className="text-[11px] font-black uppercase italic leading-none text-gray-900">{selectedCustomer?.name}</p>
                     </div>
                     <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100">
                        <p className="text-[8px] font-black text-gray-800 uppercase mb-2 tracking-widest border-b border-gray-100 pb-1">Técnico Responsável</p>
                        <p className="text-[11px] font-black uppercase italic leading-none text-gray-900">{customization.technicianName}</p>
                     </div>
                  </div>

                  <div className="mb-8">
                     <h4 className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-3 border-b border-gray-50 pb-1">Diagnóstico do Equilíbrio Químico</h4>
                     <div className="grid grid-cols-4 gap-3">
                        {[{l:'pH',v:values.ph},{l:'Cl. L.',v:values.cloroLivre},{l:'Alc.',v:values.alcalinidade},{l:'Cian.',v:values.acidoCianurico}].map((s,i) => (
                          <div key={i} className="text-center bg-gray-50 p-3 rounded-xl">
                            <p className="text-[7px] font-black text-gray-400 uppercase">{s.l}</p>
                            <p className="text-lg font-black text-blue-800">{s.v}</p>
                          </div>
                        ))}
                     </div>
                  </div>

                  <div className="mb-8">
                     <h4 className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-3 border-b border-gray-50 pb-1">Produtos e Químicos Aplicados</h4>
                     <div className="grid grid-cols-2 gap-4">
                        {CHEMICAL_PRODUCTS.filter(p => productsAdded[p.name] > 0).map(p => (
                          <div key={p.name} className="flex justify-between items-center p-3 bg-blue-50/30 rounded-xl border border-blue-50">
                             <span className="text-[10px] font-bold text-gray-700">{p.name}</span>
                             <span className="text-[11px] font-black text-blue-800 italic">{productsAdded[p.name]} {p.unit}</span>
                          </div>
                        ))}
                        {CHEMICAL_PRODUCTS.every(p => productsAdded[p.name] === 0) && (
                          <p className="col-span-2 text-[9px] text-gray-400 italic">Nenhum produto adicionado nesta visita.</p>
                        )}
                     </div>
                  </div>

                  <div className="mb-8">
                     <h4 className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-3 border-b border-gray-50 pb-1">Intervenções Efetuadas</h4>
                     <div className="grid grid-cols-2 gap-x-6 gap-y-2">
                        {Object.entries(tasks).map(([key, val]) => val && (
                          <div key={key} className="flex items-center gap-2 text-[9px] font-bold text-gray-700">
                            <div className="w-2 h-2 rounded-full bg-blue-500" /> {TASK_LABELS[key as keyof MeasurementTasks]}
                          </div>
                        ))}
                     </div>
                  </div>

                  {values.malfunctions && (
                    <div className="mb-8 bg-red-50/50 p-6 rounded-3xl border border-red-100">
                       <h4 className="text-[9px] font-black text-red-600 uppercase tracking-widest mb-3">Avarias Detetadas</h4>
                       <p className="text-[10px] font-bold text-red-900 italic">{values.malfunctions}</p>
                    </div>
                  )}
                  
                  {values.observations && (
                    <div className="mb-8 bg-blue-50/50 p-6 rounded-3xl border border-blue-100">
                       <h4 className="text-[9px] font-black text-blue-600 uppercase tracking-widest mb-3">Observações e Sugestões</h4>
                       <p className="text-[10px] font-bold text-blue-900 italic">{values.observations}</p>
                    </div>
                  )}

                  {paymentReceived.active && (
                    <div className="mb-8 bg-green-50 p-6 rounded-3xl border border-green-200 flex justify-between items-center">
                       <div>
                          <h4 className="text-[9px] font-black text-green-700 uppercase tracking-widest">Pagamento Liquidado</h4>
                          <p className="text-[10px] font-bold text-green-800 italic mt-1">Ref: {paymentReceived.referenceMonth}</p>
                       </div>
                       <p className="text-xl font-black text-green-900 italic">{formatCurrency(paymentReceived.amount)}</p>
                    </div>
                  )}

                  {aiAnalysis && (
                    <div className="mb-8 bg-blue-50/50 p-6 rounded-3xl border border-blue-100">
                       <h4 className="text-[9px] font-black text-blue-600 uppercase tracking-widest mb-3">Análise IA</h4>
                       <p className="text-[10px] font-bold text-gray-700 leading-relaxed italic whitespace-pre-line">{aiAnalysis}</p>
                    </div>
                  )}

                  <footer className="mt-10 pt-6 border-t border-gray-50 text-center">
                    <p className="text-[8px] font-black text-gray-200 uppercase tracking-[0.3em]">PoolMaster Pro Operational System • Emitido Digitalmente</p>
                  </footer>
               </div>
            </div>
          </div>
        )}
      </div>

      <footer className="p-10 bg-gray-50 border-t border-gray-100 flex justify-between">
        {step > 1 ? <button onClick={() => setStep(step - 1)} className="px-8 py-5 font-black text-gray-500 flex items-center gap-3 italic uppercase text-xs transition-colors hover:text-blue-600"><ChevronLeft size={20} /> Retroceder</button> : <button onClick={onCancel} className="px-8 py-5 font-black text-red-400 uppercase text-xs italic transition-colors hover:text-red-600">Cancelar</button>}
        {step < 4 ? (
           <button disabled={step === 1 && !selectedPoolId && !isAddingQuickCustomer} onClick={() => setStep(step + 1)} className="bg-blue-600 text-white px-12 py-5 rounded-[24px] font-black flex items-center gap-3 hover:bg-blue-700 shadow-xl uppercase text-xs italic transition-all disabled:opacity-50">Próximo Passo <ChevronRight size={20} /></button>
        ) : (
           <button onClick={saveMeasurement} className="bg-green-600 text-white px-16 py-5 rounded-[24px] font-black flex items-center gap-3 hover:bg-green-700 shadow-xl uppercase text-xs italic transition-all active:scale-95">Finalizar e Emitir <Save size={20} /></button>
        )}
      </footer>
    </div>
  );
};
