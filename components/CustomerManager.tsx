
import React, { useState, useMemo } from 'react';
import { Customer, Pool, MaintenanceFrequency, PaymentStatus, CustomerType, Measurement } from '../types';
import { 
  UserCheck, 
  Trash2, 
  MapPin, 
  Phone, 
  Waves, 
  Settings, 
  Map as MapIcon, 
  Navigation, 
  Info, 
  PlusCircle, 
  ThermometerSun, 
  LocateFixed, 
  CalendarDays, 
  Clock, 
  DollarSign, 
  Wallet, 
  CheckCircle2, 
  AlertCircle, 
  HelpCircle, 
  MessageCircle, 
  FileSearch,
  Edit3,
  X,
  Search,
  Loader2,
  Save,
  Calendar,
  Zap,
  Droplets,
  Thermometer,
  Hammer,
  Filter,
  User,
  CalendarRange,
  Layout,
  LayoutGrid,
  History,
  FlaskConical,
  Package,
  ArrowRight,
  TrendingUp,
  Euro,
  Printer,
  Flame
} from 'lucide-react';

interface Props {
  customers: Customer[];
  setCustomers: React.Dispatch<React.SetStateAction<Customer[]>>;
  measurements?: Measurement[]; 
  onViewHistory?: (customerId: string) => void;
}

const formatCurrency = (val: number, decimals: number = 2) => {
  return new Intl.NumberFormat('en-US', { 
    minimumFractionDigits: decimals, 
    maximumFractionDigits: decimals 
  }).format(val) + '€';
};

const DEFAULT_PRICES: Record<string, number> = {
  'Redutor de pH (Líquido)': 1.54,
  'Redutor de pH (Sólido)': 0.00168,
  'Elevador de pH (Sólido)': 0.00192,
  'Incrementador de pH': 0.00192,
  'Pastilhas de Cloro': 1.86,
  'Pastilhas 5 Ações': 2.08,
  'Cloro Choque': 0.0116,
  'Cloro Shock': 0.0116,
  'Bromo': 0.0170,
  'Oxigénio Ativo': 0.00225,
  'Sal': 0.58,
  'Antialgas': 0.0044,
  'Algicida Choque': 0.0057,
  'Floculante': 0.0036,
  'Clarificante': 0.0039,
  'Limpa Bordas': 0.012,
  'Sequestrante Metais': 0.024,
  'Estabilizador Cloro': 0.007,
  'Bicarbonato de Sódio': 0.00128,
  'Areia Filtro': 0.48,
  'Vidro Filtrante': 1.42,
  'Bidão 25L pH-': 38.50,
  'Bidão 25L pH+': 42.00,
  'Bidão 25L Hipoclorito': 35.00,
};

const DAYS_OF_WEEK = [
  { id: 1, label: "Segunda-feira" },
  { id: 2, label: "Terça-feira" },
  { id: 3, label: "Quarta-feira" },
  { id: 4, label: "Quinta-feira" },
  { id: 5, label: "Sexta-feira" },
  { id: 6, label: "Sábado" },
  { id: 7, label: "Domingo" },
];

export const CustomerManager: React.FC<Props> = ({ customers, setCustomers, measurements = [], onViewHistory }) => {
  const [formMode, setFormMode] = useState<'add' | 'edit' | 'details' | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingCustomer, setDeletingCustomer] = useState<Customer | null>(null);
  const [loadingLoc, setLoadingLoc] = useState(false);
  const [activeFilter, setActiveFilter] = useState<CustomerType | 'todos'>('todos');
  const [frequencyFilter, setFrequencyFilter] = useState<MaintenanceFrequency | 'todos'>('todos');

  const productPrices = useMemo(() => {
    const saved = localStorage.getItem('pool_product_prices');
    return saved ? JSON.parse(saved) : DEFAULT_PRICES;
  }, []);
  
  const initialCustState: Partial<Customer> = { 
    name: '', phone: '', nif: '', email: '', address: '', customerType: 'manutenção',
    maintenanceFrequency: 'semanal', maintenanceDay: 1, maintenanceStartDate: new Date().toISOString().split('T')[0],
    monthlyFee: 0, billingDay: 1, paymentStatus: 'pendente', pools: [] 
  };

  const initialPoolState: Partial<Pool> = {
    name: 'Piscina Principal', volume: 20000, type: 'fibra', installation: 'encastrada',
    equipment: { 
      electrolysisBrand: '', electrolysisModel: '', phDoserBrand: '', phDoserModel: '', 
      chlorineDoserBrand: '', chlorineDoserModel: '', 
      pumpBrand: '', pumpModel: '', filterBrand: '', filterModel: '',
      otherTreatment: '',
      treatmentType: 'Cloro', heatPumpBrand: '', heatPumpModel: '', electricResistanceBrand: '', electricResistanceModel: '', otherHeating: ''
    }
  };

  const [newCust, setNewCust] = useState<Partial<Customer>>(initialCustState);
  const [newPool, setNewPool] = useState<Partial<Pool>>(initialPoolState);
  const [coords, setCoords] = useState<{lat: number, lng: number} | undefined>(undefined);
  const [volumeM3, setVolumeM3] = useState<number>(20);

  const getCurrentLocation = () => {
    setLoadingLoc(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          setCoords({ lat, lng });
          try {
            const controller = new AbortController();
            const id = setTimeout(() => controller.abort(), 5000);
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`, { signal: controller.signal });
            clearTimeout(id);
            if (!res.ok) throw new Error("Falha no serviço Nominatim");
            const data = await res.json();
            if (data && data.display_name) {
              setNewCust(prev => ({ ...prev, address: data.display_name }));
            }
          } catch (e) {
            console.error(e);
          } finally {
            setLoadingLoc(false);
          }
        },
        () => {
          alert("Erro GPS.");
          setLoadingLoc(false);
        }
      );
    } else {
      setLoadingLoc(false);
    }
  };

  const searchLocationByAddress = async () => {
    if (!newCust.address) return;
    setLoadingLoc(true);
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(newCust.address)}&limit=1`);
      if (!response.ok) throw new Error("Erro.");
      const data = await response.json();
      if (data && data.length > 0) {
        setCoords({ lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) });
        alert("Localização validada!");
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingLoc(false);
    }
  };

  const startEdit = (c: Customer) => {
    setFormMode('edit');
    setEditingId(c.id);
    setNewCust(c);
    if (c.pools && c.pools.length > 0) {
      setNewPool(c.pools[0]);
      setVolumeM3(c.pools[0].volume / 1000);
    }
    setCoords(c.coordinates);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const showDetails = (c: Customer) => {
    setFormMode('details');
    setNewCust(c);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSave = () => {
    if (!newCust.name || !newCust.phone) return;
    const pool: Pool = {
      id: newPool.id || Date.now().toString() + "-p1",
      name: newPool.name || 'Piscina Principal',
      volume: volumeM3 * 1000,
      type: (newPool.type as any) || 'fibra',
      installation: (newPool.installation as any) || 'encastrada',
      equipment: {
        treatmentType: newPool.equipment?.treatmentType || 'Cloro',
        electrolysisBrand: newPool.equipment?.electrolysisBrand || '',
        electrolysisModel: newPool.equipment?.electrolysisModel || '',
        phDoserBrand: newPool.equipment?.phDoserBrand || '',
        phDoserModel: newPool.equipment?.phDoserModel || '',
        chlorineDoserBrand: newPool.equipment?.chlorineDoserBrand || '',
        chlorineDoserModel: newPool.equipment?.chlorineDoserModel || '',
        pumpBrand: newPool.equipment?.pumpBrand || '',
        pumpModel: newPool.equipment?.pumpModel || '',
        filterBrand: newPool.equipment?.filterBrand || '',
        filterModel: newPool.equipment?.filterModel || '',
        otherTreatment: newPool.equipment?.otherTreatment || '',
        heatPumpBrand: newPool.equipment?.heatPumpBrand || '',
        heatPumpModel: newPool.equipment?.heatPumpModel || '',
        electricResistanceBrand: newPool.equipment?.electricResistanceBrand || '',
        electricResistanceModel: newPool.equipment?.electricResistanceModel || '',
        otherHeating: newPool.equipment?.otherHeating || ''
      }
    };

    const customerData: Customer = {
      id: editingId || Date.now().toString(),
      name: newCust.name!,
      phone: newCust.phone!,
      nif: newCust.nif || '',
      email: newCust.email || '',
      address: newCust.address || '',
      customerType: (newCust.customerType as CustomerType) || 'manutenção',
      maintenanceFrequency: newCust.maintenanceFrequency as MaintenanceFrequency,
      maintenanceDay: newCust.maintenanceDay || 1,
      maintenanceStartDate: newCust.maintenanceStartDate || new Date().toISOString().split('T')[0],
      monthlyFee: newCust.monthlyFee || 0,
      billingDay: newCust.billingDay || 1,
      paymentStatus: (newCust.paymentStatus as PaymentStatus) || 'pendente',
      coordinates: coords,
      pools: [pool],
    };

    if (formMode === 'edit') {
      setCustomers(customers.map(c => c.id === editingId ? customerData : c));
    } else {
      setCustomers([...customers, customerData]);
    }
    resetForm();
  };

  const resetForm = () => {
    setFormMode(null);
    setEditingId(null);
    setNewCust(initialCustState);
    setNewPool(initialPoolState);
    setVolumeM3(20);
    setCoords(undefined);
  };

  const deleteCustomer = (id: string) => {
    setCustomers(customers.filter(c => c.id !== id));
    setDeletingCustomer(null);
  };

  const filteredCustomers = customers.filter(c => {
    const matchesType = activeFilter === 'todos' || c.customerType === activeFilter;
    const matchesFrequency = frequencyFilter === 'todos' || c.maintenanceFrequency === frequencyFilter;
    return matchesType && matchesFrequency;
  });

  const getCustomerTypeBadge = (type: CustomerType) => {
    switch (type) {
      case 'manutenção': return <span className="bg-green-50 text-green-600 px-3 py-1 rounded-xl text-[9px] font-black uppercase flex items-center gap-1"><Waves size={10} /> Manutenção</span>;
      case 'reparação': return <span className="bg-orange-50 text-orange-600 px-3 py-1 rounded-xl text-[9px] font-black uppercase flex items-center gap-1"><Hammer size={10} /> Reparação</span>;
      case 'assistência': return <span className="bg-blue-50 text-blue-600 px-3 py-1 rounded-xl text-[9px] font-black uppercase flex items-center gap-1"><Settings size={10} /> Assistência</span>;
    }
  };

  const customerChemicalBalance = useMemo(() => {
    if (formMode !== 'details' || !newCust.id) return { totals: [], totalCost: 0, recentHistory: [] };
    const poolIds = newCust.pools?.map(p => p.id) || [];
    const customerMeasurements = measurements.filter(m => poolIds.includes(m.poolId));
    const totals: Record<string, { quantity: number, unit: string, cost: number }> = {};
    let totalCost = 0;
    customerMeasurements.forEach(m => {
      if (m.productsAdded) {
        m.productsAdded.forEach(p => {
          if (!totals[p.name]) totals[p.name] = { quantity: 0, unit: p.unit, cost: 0 };
          totals[p.name].quantity += p.quantity;
          const price = productPrices[p.name] || 0;
          const itemCost = p.quantity * price;
          totals[p.name].cost += itemCost;
          totalCost += itemCost;
        });
      }
    });
    return { totals: Object.entries(totals), totalCost, recentHistory: customerMeasurements.slice(0, 5) };
  }, [formMode, newCust.id, measurements, productPrices]);

  return (
    <div className="space-y-6 pb-24">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-2xl md:text-3xl font-black text-gray-900 tracking-tight uppercase italic">Gestão de <span className="text-blue-600">Clientes</span></h2>
          <p className="text-gray-500 text-[10px] md:text-sm font-medium italic">Registo detalhado de ativos e contratos.</p>
        </div>
        <div className="flex items-center gap-2 md:gap-3 no-print">
          <button 
            onClick={() => window.print()} 
            className="bg-white text-gray-600 px-4 md:px-6 py-2.5 md:py-4 rounded-xl md:rounded-[24px] border border-gray-100 flex items-center gap-2 md:gap-3 hover:bg-gray-50 shadow-sm font-black uppercase text-[8px] md:text-xs tracking-widest transition-all"
          >
            <Printer size={16} className="md:w-5 md:h-5" /> Imprimir
          </button>
          <button onClick={() => { resetForm(); setFormMode('add'); }} className="bg-blue-600 text-white px-5 md:px-8 py-2.5 md:py-4 rounded-xl md:rounded-[24px] flex items-center gap-2 md:gap-3 hover:bg-blue-700 shadow-xl font-black uppercase text-[8px] md:text-xs tracking-widest">
            <PlusCircle size={16} className="md:w-5 md:h-5" /> Novo Cliente
          </button>
        </div>
      </div>

      {!formMode && (
        <div className="flex flex-col gap-3 md:gap-4 no-print">
          <div className="flex flex-wrap items-center gap-2 md:gap-3 bg-white/50 p-1.5 md:p-2 rounded-2xl md:rounded-[32px] border border-white backdrop-blur-sm w-fit">
            <button onClick={() => setActiveFilter('todos')} className={`px-4 md:px-6 py-2 md:py-3 rounded-xl md:rounded-2xl text-[8px] md:text-[10px] font-black uppercase transition-all ${activeFilter === 'todos' ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-400 hover:text-blue-600'}`}>Todos</button>
            <button onClick={() => setActiveFilter('manutenção')} className={`px-4 md:px-6 py-2 md:py-3 rounded-xl md:rounded-2xl text-[8px] md:text-[10px] font-black uppercase transition-all ${activeFilter === 'manutenção' ? 'bg-green-600 text-white shadow-lg' : 'text-gray-400 hover:text-green-600'}`}>Manutenção</button>
            <button onClick={() => setActiveFilter('reparação')} className={`px-4 md:px-6 py-2 md:py-3 rounded-xl md:rounded-2xl text-[8px] md:text-[10px] font-black uppercase transition-all ${activeFilter === 'reparação' ? 'bg-orange-600 text-white shadow-lg' : 'text-gray-400 hover:text-orange-600'}`}>Reparação</button>
          </div>
        </div>
      )}

      {formMode === 'details' && (
        <div className="bg-white p-6 md:p-10 rounded-[32px] md:rounded-[60px] shadow-2xl border-2 md:border-4 border-blue-50 animate-in zoom-in-95 duration-500 overflow-hidden relative">
            <div className="absolute top-4 md:top-10 right-4 md:right-10 flex items-center gap-2 md:gap-3 no-print">
              <button 
                onClick={() => window.print()} 
                className="p-2 md:p-3 bg-white text-gray-400 hover:text-blue-600 rounded-xl md:rounded-2xl border border-gray-100 transition-all shadow-sm"
                title="Imprimir Detalhes"
              >
                <Printer size={18} className="md:w-6 md:h-6" />
              </button>
              <button onClick={resetForm} className="text-gray-300 hover:text-red-500 transition-colors"><X size={24} className="md:w-8 md:h-8" /></button>
            </div>
            
            <header className="flex flex-col md:flex-row md:items-center gap-4 md:gap-6 mb-8 md:mb-12">
               <div className="bg-blue-900 p-4 md:p-5 rounded-2xl md:rounded-[28px] text-white shadow-xl w-fit"><User size={32} className="md:w-10 md:h-10" /></div>
               <div>
                  <h3 className="text-2xl md:text-4xl font-black text-blue-900 uppercase italic tracking-tighter leading-none">{newCust.name}</h3>
                  <div className="flex flex-wrap gap-2 mt-2 md:mt-3">
                     {getCustomerTypeBadge(newCust.customerType as any)}
                     <span className="bg-gray-100 text-gray-500 px-3 md:px-4 py-1 md:py-1.5 rounded-lg md:rounded-xl text-[8px] md:text-[9px] font-black uppercase flex items-center gap-1.5 md:gap-2"><MapPin size={10} className="md:w-3 md:h-3"/> {newCust.address}</span>
                  </div>
               </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
               {/* Coluna Esquerda: Informações Gerais */}
               <div className="lg:col-span-8 space-y-10">
                  
                  {/* Grid de Informações de Contacto e Contrato */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     <section className="bg-gray-50 p-8 rounded-[40px] border border-gray-100 space-y-6">
                        <h4 className="text-xs font-black text-blue-600 uppercase tracking-[0.2em] flex items-center gap-2">
                           <Phone size={14} /> Contactos e Identificação
                        </h4>
                        <div className="space-y-4">
                           <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                              <span className="text-[9px] font-black text-gray-400 uppercase">Telemóvel</span>
                              <span className="text-sm font-bold text-gray-700">{newCust.phone}</span>
                           </div>
                           <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                              <span className="text-[9px] font-black text-gray-400 uppercase">Email</span>
                              <span className="text-sm font-bold text-gray-700">{newCust.email || '---'}</span>
                           </div>
                           <div className="flex justify-between items-center">
                              <span className="text-[9px] font-black text-gray-400 uppercase">NIF</span>
                              <span className="text-sm font-bold text-gray-700">{newCust.nif || '---'}</span>
                           </div>
                        </div>
                     </section>

                     <section className="bg-gray-50 p-8 rounded-[40px] border border-gray-100 space-y-6">
                        <h4 className="text-xs font-black text-blue-600 uppercase tracking-[0.2em] flex items-center gap-2">
                           <CalendarDays size={14} /> Detalhes do Contrato
                        </h4>
                        <div className="space-y-4">
                           <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                              <span className="text-[9px] font-black text-gray-400 uppercase">Frequência</span>
                              <span className="text-sm font-bold text-gray-700 uppercase">{newCust.maintenanceFrequency}</span>
                           </div>
                           <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                              <span className="text-[9px] font-black text-gray-400 uppercase">Dia de Visita</span>
                              <span className="text-sm font-bold text-gray-700">{DAYS_OF_WEEK.find(d => d.id === newCust.maintenanceDay)?.label}</span>
                           </div>
                           <div className="flex justify-between items-center">
                              <span className="text-[9px] font-black text-gray-400 uppercase">Início</span>
                              <span className="text-sm font-bold text-gray-700">{newCust.maintenanceStartDate}</span>
                           </div>
                        </div>
                     </section>
                  </div>

                  {/* Detalhes da Piscina */}
                  <section className="bg-blue-50/30 p-10 rounded-[48px] border-2 border-blue-100 space-y-8">
                     <h4 className="text-xl font-black text-blue-900 uppercase italic flex items-center gap-4">
                        <div className="bg-white p-3 rounded-2xl shadow-sm text-blue-600"><Waves size={20} /></div>
                        Configuração da Piscina
                     </h4>
                     <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        <div className="bg-white p-6 rounded-[32px] border border-blue-50 shadow-sm">
                           <p className="text-[8px] font-black text-gray-400 uppercase mb-1">Volume</p>
                           <p className="text-xl font-black text-blue-900 italic">{(newCust.pools?.[0]?.volume || 0)/1000}<span className="text-xs ml-1">m³</span></p>
                        </div>
                        <div className="bg-white p-6 rounded-[32px] border border-blue-50 shadow-sm">
                           <p className="text-[8px] font-black text-gray-400 uppercase mb-1">Revestimento</p>
                           <p className="text-sm font-black text-blue-900 uppercase italic">{newCust.pools?.[0]?.type}</p>
                        </div>
                        <div className="bg-white p-6 rounded-[32px] border border-blue-50 shadow-sm">
                           <p className="text-[8px] font-black text-gray-400 uppercase mb-1">Instalação</p>
                           <p className="text-sm font-black text-blue-900 uppercase italic">{newCust.pools?.[0]?.installation}</p>
                        </div>
                        <div className="bg-white p-6 rounded-[32px] border border-blue-50 shadow-sm">
                           <p className="text-[8px] font-black text-gray-400 uppercase mb-1">Tratamento</p>
                           <p className="text-sm font-black text-blue-900 uppercase italic">{newCust.pools?.[0]?.equipment?.treatmentType}</p>
                        </div>
                     </div>
                     
                     {/* Equipamentos Adicionais se existirem */}
                     {(newCust.pools?.[0]?.equipment?.electrolysisBrand || newCust.pools?.[0]?.equipment?.phDoserBrand || newCust.pools?.[0]?.equipment?.heatPumpBrand) && (
                        <div className="pt-6 border-t border-blue-100 grid grid-cols-1 md:grid-cols-2 gap-6">
                           {newCust.pools?.[0]?.equipment?.pumpBrand && (
                              <div className="flex items-center gap-4 bg-white/50 p-4 rounded-2xl">
                                 <Settings size={16} className="text-gray-600" />
                                 <div>
                                    <p className="text-[8px] font-black text-gray-400 uppercase">Bomba Filtração</p>
                                    <p className="text-xs font-bold text-gray-700">{newCust.pools[0].equipment.pumpBrand} {newCust.pools[0].equipment.pumpModel}</p>
                                 </div>
                              </div>
                           )}
                           {newCust.pools?.[0]?.equipment?.filterBrand && (
                              <div className="flex items-center gap-4 bg-white/50 p-4 rounded-2xl">
                                 <Filter size={16} className="text-blue-400" />
                                 <div>
                                    <p className="text-[8px] font-black text-gray-400 uppercase">Filtro</p>
                                    <p className="text-xs font-bold text-gray-700">{newCust.pools[0].equipment.filterBrand} {newCust.pools[0].equipment.filterModel}</p>
                                 </div>
                              </div>
                           )}
                           {newCust.pools?.[0]?.equipment?.electrolysisBrand && (
                              <div className="flex items-center gap-4 bg-white/50 p-4 rounded-2xl">
                                 <Zap size={16} className="text-orange-500" />
                                 <div>
                                    <p className="text-[8px] font-black text-gray-400 uppercase">Eletrólise</p>
                                    <p className="text-xs font-bold text-gray-700">{newCust.pools[0].equipment.electrolysisBrand} {newCust.pools[0].equipment.electrolysisModel}</p>
                                 </div>
                              </div>
                           )}
                           {newCust.pools?.[0]?.equipment?.phDoserBrand && (
                              <div className="flex items-center gap-4 bg-white/50 p-4 rounded-2xl">
                                 <Droplets size={16} className="text-blue-500" />
                                 <div>
                                    <p className="text-[8px] font-black text-gray-400 uppercase">Doseadora pH</p>
                                    <p className="text-xs font-bold text-gray-700">{newCust.pools[0].equipment.phDoserBrand} {newCust.pools[0].equipment.phDoserModel}</p>
                                 </div>
                              </div>
                           )}
                           {newCust.pools?.[0]?.equipment?.chlorineDoserBrand && (
                              <div className="flex items-center gap-4 bg-white/50 p-4 rounded-2xl">
                                 <Droplets size={16} className="text-red-500" />
                                 <div>
                                    <p className="text-[8px] font-black text-gray-400 uppercase">Doseadora Cloro</p>
                                    <p className="text-xs font-bold text-gray-700">{newCust.pools[0].equipment.chlorineDoserBrand} {newCust.pools[0].equipment.chlorineDoserModel}</p>
                                 </div>
                              </div>
                           )}
                           {newCust.pools?.[0]?.equipment?.heatPumpBrand && (
                              <div className="flex items-center gap-4 bg-white/50 p-4 rounded-2xl">
                                 <Thermometer size={16} className="text-orange-600" />
                                 <div>
                                    <p className="text-[8px] font-black text-gray-400 uppercase">Bomba de Calor</p>
                                    <p className="text-xs font-bold text-gray-700">{newCust.pools[0].equipment.heatPumpBrand} {newCust.pools[0].equipment.heatPumpModel}</p>
                                 </div>
                              </div>
                           )}
                           {newCust.pools?.[0]?.equipment?.electricResistanceBrand && (
                              <div className="flex items-center gap-4 bg-white/50 p-4 rounded-2xl">
                                 <Zap size={16} className="text-yellow-500" />
                                 <div>
                                    <p className="text-[8px] font-black text-gray-400 uppercase">Resistência Elétrica</p>
                                    <p className="text-xs font-bold text-gray-700">{newCust.pools[0].equipment.electricResistanceBrand} {newCust.pools[0].equipment.electricResistanceModel}</p>
                                 </div>
                              </div>
                           )}
                           {newCust.pools?.[0]?.equipment?.otherHeating && (
                              <div className="flex items-center gap-4 bg-white/50 p-4 rounded-2xl">
                                 <Flame size={16} className="text-red-500" />
                                 <div>
                                    <p className="text-[8px] font-black text-gray-400 uppercase">Outro Aquecimento</p>
                                    <p className="text-xs font-bold text-gray-700">{newCust.pools[0].equipment.otherHeating}</p>
                                 </div>
                              </div>
                           )}
                        </div>
                     )}
                  </section>

                  {/* Extrato de Consumíveis */}
                  <section className="bg-gray-50 p-10 rounded-[48px] border border-gray-100 relative overflow-hidden group">
                     <h4 className="text-xl font-black text-blue-900 uppercase italic mb-8 flex items-center gap-4">
                        <div className="bg-white p-3 rounded-2xl shadow-sm text-blue-600"><Package size={20} /></div>
                        Histórico de Consumíveis
                     </h4>
                     <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 relative z-10">
                        {customerChemicalBalance.totals.length > 0 ? (
                           customerChemicalBalance.totals.map(([name, data]) => {
                              const unit = data.unit;
                              const isSmall = unit === 'g' || unit === 'ml';
                              const refPrice = productPrices[name] || 0;
                              const displayPrice = isSmall ? refPrice * 100 : refPrice;

                              return (
                                <div key={name} className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm flex flex-col justify-between">
                                   <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1 truncate">{name}</p>
                                   <div className="flex items-end justify-between">
                                      <p className="text-2xl font-black text-blue-900 italic leading-none">{data.quantity.toFixed(1)}<span className="text-xs ml-1 text-blue-400">{unit}</span></p>
                                      <div className="text-right">
                                         <p className="text-[10px] font-black text-orange-500">{formatCurrency(data.cost)}</p>
                                         <p className="text-[7px] font-black text-gray-300 uppercase tracking-tighter">Ref: {formatCurrency(displayPrice)}/{isSmall ? `100${unit}` : unit}</p>
                                      </div>
                                   </div>
                                </div>
                              );
                           })
                        ) : (
                           <p className="col-span-full text-center py-10 text-gray-400 italic font-medium">Nenhum consumível registado até ao momento.</p>
                        )}
                     </div>
                     {customerChemicalBalance.totals.length > 0 && (
                        <div className="mt-8 pt-8 border-t border-gray-200 flex justify-between items-center relative z-10">
                           <div className="flex items-center gap-3">
                              <Euro size={24} className="text-blue-400" />
                              <p className="text-3xl font-black text-blue-900 italic">{formatCurrency(customerChemicalBalance.totalCost)}</p>
                           </div>
                           <p className="text-[9px] font-black text-blue-400 uppercase tracking-widest">Total Acumulado em Produtos</p>
                        </div>
                     )}
                  </section>
               </div>

               {/* Coluna Direita: Resumo Financeiro e Ações */}
               <div className="lg:col-span-4 space-y-6">
                  <div className="bg-blue-900 p-10 rounded-[48px] text-white shadow-2xl relative overflow-hidden group">
                     <p className="text-[10px] font-black text-blue-200 uppercase tracking-widest mb-2">Mensalidade Contratada</p>
                     <p className="text-5xl font-black italic tracking-tighter">{formatCurrency(newCust.monthlyFee || 0)}</p>
                     <div className="mt-6 flex items-center gap-3 bg-white/10 p-3 rounded-2xl">
                        <Calendar size={16} className="text-blue-300" />
                        <p className="text-xs font-bold">Faturação: Dia {newCust.billingDay}</p>
                     </div>
                  </div>

                  <div className={`p-10 rounded-[48px] text-white shadow-xl relative overflow-hidden group ${
                     newCust.paymentStatus === 'pago' ? 'bg-green-600' : 
                     newCust.paymentStatus === 'atrasado' ? 'bg-red-600' : 'bg-orange-500'
                  }`}>
                     <p className="text-[10px] font-black text-white/60 uppercase tracking-widest mb-2">Estado de Pagamento</p>
                     <div className="flex items-center gap-4">
                        {newCust.paymentStatus === 'pago' ? <CheckCircle2 size={32} /> : 
                         newCust.paymentStatus === 'atrasado' ? <AlertCircle size={32} /> : <Clock size={32} />}
                        <p className="text-3xl font-black uppercase italic tracking-tighter">{newCust.paymentStatus}</p>
                     </div>
                  </div>

                  <div className="bg-gray-50 p-8 rounded-[40px] border border-gray-100 space-y-4">
                     <button 
                        onClick={() => startEdit(newCust as Customer)}
                        className="w-full bg-white text-blue-900 py-5 rounded-3xl font-black uppercase text-xs tracking-widest shadow-sm hover:bg-blue-600 hover:text-white transition-all flex items-center justify-center gap-3"
                     >
                        <Edit3 size={18} /> Editar Cadastro
                     </button>
                     <button 
                        onClick={() => onViewHistory?.(newCust.id!)}
                        className="w-full bg-white text-gray-600 py-5 rounded-3xl font-black uppercase text-xs tracking-widest shadow-sm hover:bg-gray-800 hover:text-white transition-all flex items-center justify-center gap-3"
                     >
                        <History size={18} /> Ver Histórico
                     </button>
                  </div>
               </div>
            </div>
        </div>
      )}

      {(formMode === 'add' || formMode === 'edit') && (
        <div className="bg-white p-10 rounded-[60px] shadow-2xl border-4 border-blue-50 animate-in zoom-in-95 duration-500 overflow-hidden relative">
          <button onClick={resetForm} className="absolute top-10 right-10 text-gray-300 hover:text-red-500 transition-colors"><X size={32} /></button>
          
          <header className="flex items-center gap-6 mb-12">
            <div className="bg-blue-600 p-5 rounded-[28px] text-white shadow-xl">
              {formMode === 'add' ? <PlusCircle size={40} /> : <Edit3 size={40} />}
            </div>
            <div>
              <h3 className="text-4xl font-black text-blue-900 uppercase italic tracking-tighter leading-none">
                {formMode === 'add' ? 'Novo Cliente' : 'Editar Cliente'}
              </h3>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-2 italic">
                {formMode === 'add' ? 'Preencha os dados para registar um novo contrato.' : `A alterar dados de ${newCust.name}`}
              </p>
            </div>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-8 space-y-12">
              {/* Dados Pessoais */}
              <section className="space-y-6">
                <h4 className="text-xs font-black text-blue-600 uppercase tracking-[0.3em] flex items-center gap-3">
                  <User size={16} /> Informação Pessoal
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-2">Nome Completo</label>
                    <input 
                      type="text" 
                      className="w-full p-5 rounded-3xl bg-gray-50 border-2 border-transparent focus:border-blue-500 outline-none font-bold text-sm shadow-inner transition-all"
                      value={newCust.name}
                      onChange={e => setNewCust({...newCust, name: e.target.value})}
                      placeholder="Ex: João Silva"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-2">Telemóvel</label>
                    <input 
                      type="text" 
                      className="w-full p-5 rounded-3xl bg-gray-50 border-2 border-transparent focus:border-blue-500 outline-none font-bold text-sm shadow-inner transition-all"
                      value={newCust.phone}
                      onChange={e => setNewCust({...newCust, phone: e.target.value})}
                      placeholder="912 345 678"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-2">Email</label>
                    <input 
                      type="email" 
                      className="w-full p-5 rounded-3xl bg-gray-50 border-2 border-transparent focus:border-blue-500 outline-none font-bold text-sm shadow-inner transition-all"
                      value={newCust.email}
                      onChange={e => setNewCust({...newCust, email: e.target.value})}
                      placeholder="cliente@email.com"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-2">NIF</label>
                    <input 
                      type="text" 
                      className="w-full p-5 rounded-3xl bg-gray-50 border-2 border-transparent focus:border-blue-500 outline-none font-bold text-sm shadow-inner transition-all"
                      value={newCust.nif}
                      onChange={e => setNewCust({...newCust, nif: e.target.value})}
                      placeholder="123456789"
                    />
                  </div>
                </div>
              </section>

              {/* Localização */}
              <section className="space-y-6">
                <h4 className="text-xs font-black text-blue-600 uppercase tracking-[0.3em] flex items-center gap-3">
                  <MapPin size={16} /> Localização
                </h4>
                <div className="space-y-4">
                  <div className="flex gap-3">
                    <div className="flex-1 relative">
                      <input 
                        type="text" 
                        className="w-full p-5 rounded-3xl bg-gray-50 border-2 border-transparent focus:border-blue-500 outline-none font-bold text-sm shadow-inner transition-all"
                        value={newCust.address}
                        onChange={e => setNewCust({...newCust, address: e.target.value})}
                        placeholder="Morada completa..."
                      />
                      <button 
                        onClick={searchLocationByAddress}
                        className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-white text-blue-600 rounded-xl shadow-sm hover:bg-blue-50"
                        title="Validar Morada"
                      >
                        <Search size={18} />
                      </button>
                    </div>
                    <button 
                      onClick={getCurrentLocation}
                      disabled={loadingLoc}
                      className="px-6 py-5 rounded-3xl bg-blue-50 text-blue-600 font-black text-[10px] uppercase tracking-widest flex items-center gap-2 hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                    >
                      {loadingLoc ? <Loader2 size={16} className="animate-spin" /> : <LocateFixed size={16} />}
                      GPS
                    </button>
                  </div>
                  {coords && (
                    <div className="p-4 bg-green-50 rounded-2xl border border-green-100 flex items-center gap-3 text-green-700">
                      <CheckCircle2 size={16} />
                      <p className="text-[10px] font-black uppercase tracking-widest">Coordenadas validadas: {coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}</p>
                    </div>
                  )}
                </div>
              </section>

              {/* Contrato */}
              <section className="space-y-6">
                <h4 className="text-xs font-black text-blue-600 uppercase tracking-[0.3em] flex items-center gap-3">
                  <CalendarDays size={16} /> Detalhes do Contrato
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-2">Tipo de Cliente</label>
                    <select 
                      className="w-full p-5 rounded-3xl bg-gray-50 border-2 border-transparent focus:border-blue-500 outline-none font-bold text-sm shadow-inner appearance-none"
                      value={newCust.customerType}
                      onChange={e => setNewCust({...newCust, customerType: e.target.value as CustomerType})}
                    >
                      <option value="manutenção">Manutenção</option>
                      <option value="reparação">Reparação</option>
                      <option value="assistência">Assistência</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-2">Frequência</label>
                    <select 
                      className="w-full p-5 rounded-3xl bg-gray-50 border-2 border-transparent focus:border-blue-500 outline-none font-bold text-sm shadow-inner appearance-none"
                      value={newCust.maintenanceFrequency}
                      onChange={e => setNewCust({...newCust, maintenanceFrequency: e.target.value as MaintenanceFrequency})}
                    >
                      <option value="semanal">Semanal</option>
                      <option value="quinzenal">Quinzenal</option>
                      <option value="mensal">Mensal</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-2">Dia de Manutenção</label>
                    <select 
                      className="w-full p-5 rounded-3xl bg-gray-50 border-2 border-transparent focus:border-blue-500 outline-none font-bold text-sm shadow-inner appearance-none"
                      value={newCust.maintenanceDay}
                      onChange={e => setNewCust({...newCust, maintenanceDay: parseInt(e.target.value)})}
                    >
                      {DAYS_OF_WEEK.map(d => <option key={d.id} value={d.id}>{d.label}</option>)}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-2">Início do Contrato</label>
                    <input 
                      type="date" 
                      className="w-full p-5 rounded-3xl bg-gray-50 border-2 border-transparent focus:border-blue-500 outline-none font-bold text-sm shadow-inner"
                      value={newCust.maintenanceStartDate}
                      onChange={e => setNewCust({...newCust, maintenanceStartDate: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-2">Mensalidade (€)</label>
                    <input 
                      type="number" 
                      className="w-full p-5 rounded-3xl bg-gray-50 border-2 border-transparent focus:border-blue-500 outline-none font-black text-xl text-blue-600 shadow-inner"
                      value={newCust.monthlyFee}
                      onChange={e => setNewCust({...newCust, monthlyFee: parseFloat(e.target.value) || 0})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-2">Dia de Faturação</label>
                    <input 
                      type="number" 
                      min="1" max="31"
                      className="w-full p-5 rounded-3xl bg-gray-50 border-2 border-transparent focus:border-blue-500 outline-none font-bold text-sm shadow-inner"
                      value={newCust.billingDay}
                      onChange={e => setNewCust({...newCust, billingDay: parseInt(e.target.value) || 1})}
                    />
                  </div>
                </div>
              </section>

              {/* Piscina */}
              <section className="space-y-6">
                <h4 className="text-xs font-black text-blue-600 uppercase tracking-[0.3em] flex items-center gap-3">
                  <Waves size={16} /> Detalhes da Piscina
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-2">Nome da Piscina</label>
                    <input 
                      type="text" 
                      className="w-full p-5 rounded-3xl bg-gray-50 border-2 border-transparent focus:border-blue-500 outline-none font-bold text-sm shadow-inner"
                      value={newPool.name}
                      onChange={e => setNewPool({...newPool, name: e.target.value})}
                      placeholder="Piscina Principal"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-2">Volume (m³)</label>
                    <input 
                      type="number" 
                      className="w-full p-5 rounded-3xl bg-gray-50 border-2 border-transparent focus:border-blue-500 outline-none font-black text-xl text-blue-600 shadow-inner"
                      value={volumeM3}
                      onChange={e => setVolumeM3(parseFloat(e.target.value) || 0)}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-2">Tipo de Revestimento</label>
                    <select 
                      className="w-full p-5 rounded-3xl bg-gray-50 border-2 border-transparent focus:border-blue-500 outline-none font-bold text-sm shadow-inner appearance-none"
                      value={newPool.type}
                      onChange={e => setNewPool({...newPool, type: e.target.value as any})}
                    >
                      <option value="fibra">Fibra</option>
                      <option value="tela">Tela</option>
                      <option value="mosaico">Mosaico</option>
                      <option value="vinil">Vinil</option>
                      <option value="alvenaria">Alvenaria</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-2">Tipo de Instalação</label>
                    <select 
                      className="w-full p-5 rounded-3xl bg-gray-50 border-2 border-transparent focus:border-blue-500 outline-none font-bold text-sm shadow-inner appearance-none"
                      value={newPool.installation}
                      onChange={e => setNewPool({...newPool, installation: e.target.value as any})}
                    >
                      <option value="encastrada">Encastrada</option>
                      <option value="sobre-solo">Sobre-solo</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-2">Tratamento Principal</label>
                    <select 
                      className="w-full p-5 rounded-3xl bg-gray-50 border-2 border-transparent focus:border-blue-500 outline-none font-bold text-sm shadow-inner appearance-none"
                      value={newPool.equipment?.treatmentType}
                      onChange={e => setNewPool({...newPool, equipment: {...newPool.equipment!, treatmentType: e.target.value}})}
                    >
                      <option value="Cloro">Cloro</option>
                      <option value="Sal">Sal</option>
                      <option value="Bromo">Bromo</option>
                      <option value="Oxigénio">Oxigénio</option>
                      <option value="UV">UV</option>
                      <option value="Ozono">Ozono</option>
                    </select>
                  </div>
                </div>
                
                {/* Equipamento Técnico */}
                <div className="pt-6 border-t border-gray-100 space-y-6">
                  <h4 className="text-xs font-black text-blue-600 uppercase tracking-[0.3em] flex items-center gap-3">
                    <Zap size={16} /> Equipamento Técnico
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Eletrólise */}
                    <div className="space-y-4 p-6 bg-gray-50 rounded-[32px] border border-gray-100">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">Eletrólise de Sal</p>
                      <div className="grid grid-cols-2 gap-4">
                        <input 
                          type="text" 
                          className="w-full p-4 rounded-2xl bg-white border border-gray-100 focus:border-blue-500 outline-none font-bold text-xs"
                          value={newPool.equipment?.electrolysisBrand}
                          onChange={e => setNewPool({...newPool, equipment: {...newPool.equipment!, electrolysisBrand: e.target.value}})}
                          placeholder="Marca"
                        />
                        <input 
                          type="text" 
                          className="w-full p-4 rounded-2xl bg-white border border-gray-100 focus:border-blue-500 outline-none font-bold text-xs"
                          value={newPool.equipment?.electrolysisModel}
                          onChange={e => setNewPool({...newPool, equipment: {...newPool.equipment!, electrolysisModel: e.target.value}})}
                          placeholder="Modelo"
                        />
                      </div>
                    </div>

                    {/* Doseadora pH */}
                    <div className="space-y-4 p-6 bg-gray-50 rounded-[32px] border border-gray-100">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">Doseadora de pH</p>
                      <div className="grid grid-cols-2 gap-4">
                        <input 
                          type="text" 
                          className="w-full p-4 rounded-2xl bg-white border border-gray-100 focus:border-blue-500 outline-none font-bold text-xs"
                          value={newPool.equipment?.phDoserBrand}
                          onChange={e => setNewPool({...newPool, equipment: {...newPool.equipment!, phDoserBrand: e.target.value}})}
                          placeholder="Marca"
                        />
                        <input 
                          type="text" 
                          className="w-full p-4 rounded-2xl bg-white border border-gray-100 focus:border-blue-500 outline-none font-bold text-xs"
                          value={newPool.equipment?.phDoserModel}
                          onChange={e => setNewPool({...newPool, equipment: {...newPool.equipment!, phDoserModel: e.target.value}})}
                          placeholder="Modelo"
                        />
                      </div>
                    </div>

                    {/* Doseadora Cloro */}
                    <div className="space-y-4 p-6 bg-gray-50 rounded-[32px] border border-gray-100">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">Doseadora de Cloro</p>
                      <div className="grid grid-cols-2 gap-4">
                        <input 
                          type="text" 
                          className="w-full p-4 rounded-2xl bg-white border border-gray-100 focus:border-blue-500 outline-none font-bold text-xs"
                          value={newPool.equipment?.chlorineDoserBrand}
                          onChange={e => setNewPool({...newPool, equipment: {...newPool.equipment!, chlorineDoserBrand: e.target.value}})}
                          placeholder="Marca"
                        />
                        <input 
                          type="text" 
                          className="w-full p-4 rounded-2xl bg-white border border-gray-100 focus:border-blue-500 outline-none font-bold text-xs"
                          value={newPool.equipment?.chlorineDoserModel}
                          onChange={e => setNewPool({...newPool, equipment: {...newPool.equipment!, chlorineDoserModel: e.target.value}})}
                          placeholder="Modelo"
                        />
                      </div>
                    </div>

                    {/* Bomba Filtração */}
                    <div className="space-y-4 p-6 bg-gray-50 rounded-[32px] border border-gray-100">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">Bomba de Filtração</p>
                      <div className="grid grid-cols-2 gap-4">
                        <input 
                          type="text" 
                          className="w-full p-4 rounded-2xl bg-white border border-gray-100 focus:border-blue-500 outline-none font-bold text-xs"
                          value={newPool.equipment?.pumpBrand}
                          onChange={e => setNewPool({...newPool, equipment: {...newPool.equipment!, pumpBrand: e.target.value}})}
                          placeholder="Marca"
                        />
                        <input 
                          type="text" 
                          className="w-full p-4 rounded-2xl bg-white border border-gray-100 focus:border-blue-500 outline-none font-bold text-xs"
                          value={newPool.equipment?.pumpModel}
                          onChange={e => setNewPool({...newPool, equipment: {...newPool.equipment!, pumpModel: e.target.value}})}
                          placeholder="Modelo"
                        />
                      </div>
                    </div>

                    {/* Filtro */}
                    <div className="space-y-4 p-6 bg-gray-50 rounded-[32px] border border-gray-100">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">Filtro</p>
                      <div className="grid grid-cols-2 gap-4">
                        <input 
                          type="text" 
                          className="w-full p-4 rounded-2xl bg-white border border-gray-100 focus:border-blue-500 outline-none font-bold text-xs"
                          value={newPool.equipment?.filterBrand}
                          onChange={e => setNewPool({...newPool, equipment: {...newPool.equipment!, filterBrand: e.target.value}})}
                          placeholder="Marca"
                        />
                        <input 
                          type="text" 
                          className="w-full p-4 rounded-2xl bg-white border border-gray-100 focus:border-blue-500 outline-none font-bold text-xs"
                          value={newPool.equipment?.filterModel}
                          onChange={e => setNewPool({...newPool, equipment: {...newPool.equipment!, filterModel: e.target.value}})}
                          placeholder="Modelo"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Aquecimento */}
                <div className="pt-6 border-t border-gray-100 space-y-6">
                  <h4 className="text-xs font-black text-orange-600 uppercase tracking-[0.3em] flex items-center gap-3">
                    <Thermometer size={16} /> Sistema de Aquecimento
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Bomba Calor */}
                    <div className="space-y-4 p-6 bg-gray-50 rounded-[32px] border border-gray-100">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">Bomba de Calor</p>
                      <div className="grid grid-cols-2 gap-4">
                        <input 
                          type="text" 
                          className="w-full p-4 rounded-2xl bg-white border border-gray-100 focus:border-blue-500 outline-none font-bold text-xs"
                          value={newPool.equipment?.heatPumpBrand}
                          onChange={e => setNewPool({...newPool, equipment: {...newPool.equipment!, heatPumpBrand: e.target.value}})}
                          placeholder="Marca"
                        />
                        <input 
                          type="text" 
                          className="w-full p-4 rounded-2xl bg-white border border-gray-100 focus:border-blue-500 outline-none font-bold text-xs"
                          value={newPool.equipment?.heatPumpModel}
                          onChange={e => setNewPool({...newPool, equipment: {...newPool.equipment!, heatPumpModel: e.target.value}})}
                          placeholder="Modelo"
                        />
                      </div>
                    </div>

                    {/* Resistência */}
                    <div className="space-y-4 p-6 bg-gray-50 rounded-[32px] border border-gray-100">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">Resistência Elétrica</p>
                      <div className="grid grid-cols-2 gap-4">
                        <input 
                          type="text" 
                          className="w-full p-4 rounded-2xl bg-white border border-gray-100 focus:border-blue-500 outline-none font-bold text-xs"
                          value={newPool.equipment?.electricResistanceBrand}
                          onChange={e => setNewPool({...newPool, equipment: {...newPool.equipment!, electricResistanceBrand: e.target.value}})}
                          placeholder="Marca"
                        />
                        <input 
                          type="text" 
                          className="w-full p-4 rounded-2xl bg-white border border-gray-100 focus:border-blue-500 outline-none font-bold text-xs"
                          value={newPool.equipment?.electricResistanceModel}
                          onChange={e => setNewPool({...newPool, equipment: {...newPool.equipment!, electricResistanceModel: e.target.value}})}
                          placeholder="Modelo"
                        />
                      </div>
                    </div>

                    {/* Outros */}
                    <div className="space-y-4 p-6 bg-gray-50 rounded-[32px] border border-gray-100 md:col-span-2">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">Outros Sistemas de Aquecimento</p>
                      <input 
                        type="text" 
                        className="w-full p-4 rounded-2xl bg-white border border-gray-100 focus:border-blue-500 outline-none font-bold text-xs"
                        value={newPool.equipment?.otherHeating}
                        onChange={e => setNewPool({...newPool, equipment: {...newPool.equipment!, otherHeating: e.target.value}})}
                        placeholder="Ex: Painéis Solares, Trocador de Calor..."
                      />
                    </div>
                  </div>
                </div>
              </section>
            </div>

            <div className="lg:col-span-4 space-y-8">
              <div className="bg-blue-900 p-10 rounded-[48px] text-white shadow-2xl relative overflow-hidden group">
                <h4 className="text-xs font-black uppercase tracking-[0.2em] mb-6">Resumo Financeiro</h4>
                <div className="space-y-6">
                  <div>
                    <p className="text-[10px] font-black text-blue-300 uppercase tracking-widest mb-1">Valor Mensal</p>
                    <p className="text-4xl font-black italic tracking-tighter">{formatCurrency(newCust.monthlyFee || 0)}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-blue-300 uppercase tracking-widest mb-1">Frequência</p>
                    <p className="text-xl font-black uppercase italic">{newCust.maintenanceFrequency}</p>
                  </div>
                </div>
                <div className="mt-10 pt-10 border-t border-white/10">
                  <button 
                    onClick={handleSave}
                    className="w-full bg-white text-blue-900 py-5 rounded-3xl font-black uppercase text-xs tracking-widest shadow-xl hover:bg-blue-50 transition-all flex items-center justify-center gap-3"
                  >
                    <Save size={20} /> Guardar Cliente
                  </button>
                  <button 
                    onClick={resetForm}
                    className="w-full mt-4 bg-white/10 text-white py-5 rounded-3xl font-black uppercase text-xs tracking-widest hover:bg-white/20 transition-all"
                  >
                    Cancelar
                  </button>
                </div>
              </div>

              <div className="bg-orange-500 p-10 rounded-[48px] text-white shadow-xl relative overflow-hidden group">
                <h4 className="text-xs font-black uppercase tracking-[0.2em] mb-6">Estado de Pagamento</h4>
                <div className="space-y-4">
                  {['pago', 'pendente', 'atrasado'].map(status => (
                    <button 
                      key={status}
                      onClick={() => setNewCust({...newCust, paymentStatus: status as PaymentStatus})}
                      className={`w-full p-4 rounded-2xl border-2 font-black uppercase text-[10px] tracking-widest transition-all flex items-center justify-between ${newCust.paymentStatus === status ? 'bg-white text-orange-600 border-white shadow-lg' : 'bg-orange-600/50 text-white border-white/20 hover:bg-orange-600'}`}
                    >
                      {status}
                      {newCust.paymentStatus === status && <CheckCircle2 size={16} />}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {!formMode && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 md:gap-8">
          {filteredCustomers.map(c => (
            <div key={c.id} className="bg-white rounded-[32px] md:rounded-[48px] shadow-sm border border-gray-100 overflow-hidden hover:shadow-2xl transition-all group flex flex-col relative">
              <div className="p-6 md:p-10">
                <div className="flex justify-between items-start mb-4 md:mb-6">
                  <div className="flex-1">
                    <h3 className="text-xl md:text-3xl font-black text-blue-900 tracking-tighter uppercase italic">{c.name}</h3>
                  </div>
                  <div className="text-right">
                     <p className="text-lg md:text-xl font-black text-blue-900 italic">{formatCurrency(c.monthlyFee || 0)}</p>
                  </div>
                </div>
                <div className="flex gap-2 no-print">
                   <button onClick={() => showDetails(c)} className="flex-1 bg-gray-50 text-blue-900 py-3 rounded-2xl font-black text-[10px] uppercase hover:bg-blue-600 hover:text-white transition-all">Detalhes</button>
                   <button onClick={() => startEdit(c)} className="bg-gray-50 text-gray-400 p-3 rounded-2xl hover:bg-orange-500 hover:text-white transition-all"><Edit3 size={18}/></button>
                   <button onClick={() => setDeletingCustomer(c)} className="bg-gray-50 text-gray-400 p-3 rounded-2xl hover:bg-red-500 hover:text-white transition-all"><Trash2 size={18}/></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal de Confirmação de Eliminação */}
      {deletingCustomer && (
        <div className="fixed inset-0 z-[200] bg-blue-950/80 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-md rounded-[48px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="p-10 text-center">
              <div className="w-20 h-20 bg-red-50 text-red-500 rounded-[32px] flex items-center justify-center mx-auto mb-6 shadow-inner">
                <Trash2 size={40} />
              </div>
              <h3 className="text-2xl font-black text-blue-900 uppercase italic tracking-tighter mb-2">Eliminar Cliente?</h3>
              <p className="text-gray-500 text-sm font-medium mb-8">
                Tem a certeza que deseja remover <span className="text-blue-600 font-bold">{deletingCustomer.name}</span>? Esta ação não pode ser revertida.
              </p>
              <div className="grid grid-cols-2 gap-4">
                <button 
                  onClick={() => setDeletingCustomer(null)}
                  className="py-4 rounded-2xl bg-gray-50 text-gray-400 font-black uppercase text-[10px] tracking-widest hover:bg-gray-100 transition-all"
                >
                  Cancelar
                </button>
                <button 
                  onClick={() => deleteCustomer(deletingCustomer.id)}
                  className="py-4 rounded-2xl bg-red-500 text-white font-black uppercase text-[10px] tracking-widest hover:bg-red-600 shadow-lg shadow-red-500/20 transition-all"
                >
                  Confirmar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
